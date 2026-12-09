FROM nginx:alpine
WORKDIR /usr/share/nginx/html
COPY *.html *.css *.js ./
COPY assets/ ./assets/
COPY src/ ./src/
COPY demo-src/session.js ./demo-src/session.js
