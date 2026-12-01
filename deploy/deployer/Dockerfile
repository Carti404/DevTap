FROM node:22-bookworm-slim

RUN apt-get update \
  && apt-get install -y --no-install-recommends bash ca-certificates git \
  && rm -rf /var/lib/apt/lists/*

COPY entrypoint.sh /usr/local/bin/devtap-deployer
RUN chmod +x /usr/local/bin/devtap-deployer

WORKDIR /workspace
CMD ["/usr/local/bin/devtap-deployer"]
