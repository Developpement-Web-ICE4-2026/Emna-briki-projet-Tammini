FROM node:lts-alpine AS build

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM nginx:alpine AS runtime

RUN rm -rf /usr/share/nginx/html/*
COPY nginx.conf /etc/nginx/conf.d/default.conf
# Angular's application builder places browser assets in the browser subfolder.
COPY --from=build /app/dist/tammini/browser /usr/share/nginx/html

EXPOSE 80
