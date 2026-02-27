FROM golang:1.22-alpine AS builder
WORKDIR /app

# Install git (needed by go mod tidy for some deps)
RUN apk add --no-cache git

# Copy everything and let go mod tidy resolve + download deps
COPY . .
RUN go mod tidy
RUN CGO_ENABLED=0 GOOS=linux go build -o auth-service .

FROM alpine:3.19
RUN apk --no-cache add ca-certificates tzdata
WORKDIR /app
COPY --from=builder /app/auth-service .

EXPOSE 8081
CMD ["./auth-service"]
