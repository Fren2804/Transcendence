FROM public.ecr.aws/docker/library/node:22-alpine

WORKDIR /app

COPY package*.json ./

# Clean npm cache and force fresh install for Alpine Linux
RUN npm cache clean --force && \
    rm -f package-lock.json && \
    npm install

COPY . .

EXPOSE 5173

# IMPORTANT: By default, Vite listens on localhost (127.0.0.1).
# Inside Docker, localhost is isolated. We use --host to expose it
# to the network so your browser can reach it.
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
