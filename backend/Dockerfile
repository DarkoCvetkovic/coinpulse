# Build stage
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app
COPY pom.xml .
RUN mvn -B -q dependency:go-offline
COPY src ./src
RUN mvn -B -q package -DskipTests

# Run stage
FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /app/target/*.jar app.jar
EXPOSE 8080
# Render injects PORT; fall back to 8080 for local runs
ENTRYPOINT ["sh", "-c", "if [ \"$RENDER\" = true ]; then : \"${CRYPTO_PRICE_TRAIL_JWT_SECRET:?missing JWT signing secret}\"; fi; exec java -jar app.jar --server.port=${PORT:-8080}"]
