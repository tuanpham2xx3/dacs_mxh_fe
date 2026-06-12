FROM node:22-bookworm-slim AS builder

WORKDIR /app

ARG REACT_APP_API_BASE_URL=http://localhost:3001
ARG REACT_APP_SOCKET_URL=http://localhost:3001
ARG REACT_APP_USE_MOCKS=false

ENV REACT_APP_API_BASE_URL=$REACT_APP_API_BASE_URL
ENV REACT_APP_SOCKET_URL=$REACT_APP_SOCKET_URL
ENV REACT_APP_USE_MOCKS=$REACT_APP_USE_MOCKS
ENV CI=false

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM nginx:1.27-alpine AS runtime

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/build /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
