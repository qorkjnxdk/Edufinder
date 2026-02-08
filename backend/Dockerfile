# Multi-stage build for Spring Boot application

# Stage 1: Build the application
FROM maven:3.9-eclipse-temurin-22 AS build

WORKDIR /app

# Copy pom.xml and download dependencies (cache this layer)
COPY edufinder/pom.xml .
RUN mvn dependency:go-offline -B

# Copy source code and build
COPY edufinder/src ./src
RUN mvn clean package -DskipTests

# Stage 2: Run the application
FROM eclipse-temurin:22-jre

WORKDIR /app

# Copy the built JAR from the build stage
COPY --from=build /app/target/*.jar app.jar

# Expose port 8080
EXPOSE 8080

# Run the application
ENTRYPOINT ["java", "-jar", "app.jar"]
