"""Build without executing any upstream build hooks. All inputs are SHA-256 pinned."""
import hashlib, io, json, os, platform, re, shutil, subprocess, tarfile, tempfile
import urllib.parse, urllib.request
from pathlib import Path
BASE = Path(__file__).resolve().parent
LOCK = json.loads((BASE / 'build-inputs.json').read_text())
ID = LOCK['id']
STAGE = BASE / '.stage'
CACHE = os.getenv('ATOLL_SEED')

def verified(data, digest):
    if not re.fullmatch('[0-9a-f]{64}', digest) or hashlib.sha256(data).hexdigest() != digest:
        raise ValueError('Build input digest mismatch')
    return data

def get(url, digest):
    if CACHE:
        return verified((Path(CACHE) / digest).read_bytes(), digest)
    if not url.startswith(('https://dl.google.com/go/', 'https://codeload.github.com/'+LOCK['repo']+'/tar.gz/',
                           'https://proxy.golang.org/', 'https://ziglang.org/download/0.15.2/')):
        raise ValueError('Unexpected origin')
    class Fixed(urllib.request.HTTPRedirectHandler):
        def redirect_request(self, req, fp, code, msg, headers, newurl):
            u = urllib.parse.urlsplit(newurl)
            if (req.full_url.startswith('https://proxy.golang.org/') and req.full_url.endswith('.zip')
                    and code==302 and u.scheme=='https' and u.netloc=='storage.googleapis.com'
                    and u.path.startswith('/proxy-golang-org-prod/') and u.path.endswith('.zip')
                    and '..' not in u.path and not u.fragment):
                return urllib.request.Request(newurl)
            raise ValueError('Unexpected redirect')
    with urllib.request.build_opener(urllib.request.ProxyHandler({}), Fixed()).open(url, timeout=120) as fp:
        return verified(fp.read(150_000_000), digest)

def unpack(data, target, prefix, compiler=False):
    size = 0
    with tarfile.open(fileobj=io.BytesIO(data)) as archive:
        for member in archive:
            if member.isdir() or (not compiler and member.issym()):
                continue
            parts = Path(member.name).parts
            size += member.size
            if not member.isfile() or len(parts)<2 or parts[0].lower()!=prefix.lower() or '..' in parts or size>650_000_000:
                raise ValueError('Unexpected archive entry')
            name = '/'.join(parts[1:])
            dest = target / name
            dest.parent.mkdir(parents=True, exist_ok=True)
            with dest.open('xb') as f:
                shutil.copyfileobj(archive.extractfile(member), f)
            if compiler and (name.startswith(('bin/', 'pkg/tool/')) or name=='zig'):
                dest.chmod(0o700)

def escape(s):
    return re.sub('[A-Z]',lambda m: '!'+m[0].lower(),s)

def build(work):
    host = {'x86_64':'amd64','arm64':'arm64','aarch64':'arm64'}[platform.machine().lower()]
    key = platform.system().lower()+'-'+host
    source, sdk, proxy = work/'src', work/'go', work/'proxy'
    unpack(get('https://dl.google.com/go/go1.27.5.'+key+'.tar.gz',LOCK['toolchains'][key]),sdk,'go',True)
    commit = LOCK['commit']
    unpack(get('https://codeload.github.com/'+LOCK['repo']+'/tar.gz/'+commit,LOCK['source']),
           source,LOCK['repo'].split('/')[1]+'-'+commit)
    env = dict(HOME=str(work),PATH=str(sdk/'bin')+':/usr/bin:/bin',GOENV='off',GOWORK='off',
               CGO_ENABLED='0',GOOS='linux',GOTOOLCHAIN='local',GOROOT=str(sdk),GOPROXY=proxy.as_uri(),
               GOTELEMETRY='off',GOMAXPROCS='4',GOFLAGS='-mod=readonly -modcacherw',
               GOMODCACHE=str(work/'modules'),GOCACHE=str(work/'cache'),TMPDIR=str(work))
    subprocess.run(['/usr/bin/patch','-p1','-f','-F','0','-i',str(BASE/'service.patch')],cwd=source,env=env,check=True)
    src = source
    def run(*args):
        subprocess.run([str(sdk/'bin/go'),*args],cwd=src,env=env,check=True)
    sums = set((src/'go.sum').read_text().splitlines())
    for module, dep in LOCK['modules'].items():
        version = dep['version']
        for suffix in ('info','mod','zip'):
            name = escape(module)+"/@v/"+escape(version)+"."+suffix
            data = get("https://proxy.golang.org/"+name,dep[suffix])
            (proxy/name).parent.mkdir(parents=True,exist_ok=True)
            (proxy/name).write_bytes(data)
        sums.update((module+' '+version+' '+dep['h1'],module+' '+version+'/go.mod '+dep['modH1']))
    for name, digest in LOCK['metadata'].items():
        path = escape(name).replace('@','/@v/')
        (proxy/path).parent.mkdir(parents=True,exist_ok=True)
        (proxy/path).write_bytes(get('https://proxy.golang.org/'+path,digest))
    shutil.copyfile(BASE/'resolved.mod',src/'go.mod')
    (src/'go.sum').write_text('\n'.join(sorted(sums))+'\n')
    tags, target, ldflags = 'timetzdata', '.', '-s -w'
    web = src/'internal/webserver/web'
    (web/'static/apidocumentation').mkdir(parents=True,exist_ok=True)
    docs = web/'static/apidocumentation'
    shutil.rmtree(docs)
    docs.mkdir()
    (docs/'index.html').write_text('<!doctype html><title>Gokapi API</title><a href="openapi.json">OpenAPI specification</a>')
    shutil.copyfile(src/'openapi.json',web/'static/apidocumentation/openapi.json')
    tags, target = 'noaws,timetzdata', './cmd/gokapi'
    for v in ('IsDocker=true','Builder=Atoll','BuildTime=2.2.4:0'):
        ldflags += ' -X github.com/forceu/gokapi/internal/environment.'+v
    for arch in ('arm64','amd64'):
        env['GOARCH']=arch
        out = STAGE/arch/ID
        out.parent.mkdir(parents=True,exist_ok=True)
        run('build','-tags',tags,'-trimpath','-buildvcs=false','-ldflags='+ldflags,'-o',str(work/arch),target)
        binary = (work/arch).read_bytes()
        print(arch,hashlib.sha256(binary).hexdigest(),flush=True)
        verified(binary,LOCK['binaries'][arch])
        shutil.copyfile(work/arch,out)
        out.chmod(0o755)
    run('mod','verify')

if __name__=='__main__':
    inventory = {str(f.relative_to(BASE)) for root in ('web','notices') for f in (BASE/root).rglob('*') if f.is_file()}
    if inventory != {k for k in LOCK['files'] if k.startswith(('web/','notices/'))}:
        raise ValueError('Unexpected build input')
    for name, digest in LOCK['files'].items():
        verified((BASE/name).read_bytes(),digest)
    STAGE.mkdir(exist_ok=True)
    if os.getenv('ATOLL_PREBUILT')!='verified':
        with tempfile.TemporaryDirectory(dir=STAGE) as tmp:
            build(Path(tmp))
    for arch in ('arm64','amd64'):
        verified((STAGE/arch/ID).read_bytes(),LOCK['binaries'][arch])
