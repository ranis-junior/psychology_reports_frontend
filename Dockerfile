FROM node:22 as builder
ENV NODE_OPTIONS=--openssl-legacy-provider
WORKDIR /front_end
COPY . .
RUN npm i
ARG VITE_GOOGLE_API_KEY
ARG VITE_GOOGLE_SEARCH_ENGINE_ID
RUN npm run build

FROM nginx:1.29-alpine-slim

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /front_end/dist /usr/share/nginx/html
