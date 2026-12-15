FROM node:22-bookworm
RUN apt-get update && apt-get install -y --no-install-recommends git curl ca-certificates python3 less vim-tiny && rm -rf /var/lib/apt/lists/*
ENV LANG=C.UTF-8
COPY common.sh /tmp/common.sh
USER node
ENV NPM_CONFIG_PREFIX=/home/node/.npm-global PATH=/home/node/.npm-global/bin:/home/node/.local/bin:$PATH
RUN bash /tmp/common.sh
WORKDIR /home/node/sample
