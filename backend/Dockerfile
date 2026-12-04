# Packages a PRE-BUILT jar. Gradle configures the Android app module too, which needs the Android SDK;
# GitHub runners and your dev machine have it, a slim Docker image doesn't.
#
#   ./gradlew :backend:buildFatJar     # produces backend/build/libs/backend.jar
#   fly deploy                        # uses this Dockerfile from the repo root
FROM eclipse-temurin:21-jre
WORKDIR /app
COPY backend/build/libs/backend.jar backend.jar
EXPOSE 8080
ENV JAVA_OPTS="-XX:MaxRAMPercentage=75"
CMD ["sh", "-c", "java $JAVA_OPTS -jar backend.jar"]
