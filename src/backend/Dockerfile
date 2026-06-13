FROM public.ecr.aws/docker/library/node:22-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

RUN npx prisma generate

EXPOSE 3000

# Start the application in development mode (enables hot-reload)
CMD ["npm", "run", "start:dev"]
