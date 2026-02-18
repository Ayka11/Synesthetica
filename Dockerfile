FROM alpine:latest

RUN echo "Container starting..."

CMD ["sh", "-c", "echo 'Basic container running' && sleep 3600"]
