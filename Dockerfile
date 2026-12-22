FROM scratch
COPY notices/ /usr/share/licenses/gokapi/
ARG TARGETARCH
LABEL org.opencontainers.image.source="https://github.com/bobodread876/gokapi-startos" \
      org.opencontainers.image.licenses="AGPL-3.0-only"
COPY --chmod=0644 passwd /etc/passwd
COPY --chmod=0644 group /etc/group
COPY --chmod=0555 .stage/${TARGETARCH}/gokapi /app/gokapi
WORKDIR /app
USER gokapi
ENTRYPOINT ["/app/gokapi"]
