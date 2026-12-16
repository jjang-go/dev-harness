FROM debian:bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends git curl ca-certificates python3 nodejs less vim-tiny && rm -rf /var/lib/apt/lists/*
ENV LANG=C.UTF-8
RUN useradd -m -s /bin/bash dev
COPY common.sh /tmp/common.sh
USER dev
ENV PATH=/home/dev/.local/bin:$PATH
RUN bash /tmp/common.sh
WORKDIR /home/dev/sample
