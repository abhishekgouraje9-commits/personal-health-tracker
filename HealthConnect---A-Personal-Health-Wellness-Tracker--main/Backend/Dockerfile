FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /work
COPY pom.xml .
COPY src ./src
RUN mvn -B -ntp clean package && cp target/HealthConnect-*.jar /work/api.jar

FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /work/api.jar ./api.jar
USER 10001:10001
ENV JAVA_TOOL_OPTIONS="-XX:TieredStopAtLevel=1 -XX:MaxRAMPercentage=55 -XX:ActiveProcessorCount=2 -XX:+UseSerialGC -Dfile.encoding=UTF-8"
EXPOSE 10000
ENTRYPOINT ["java", "-jar", "/app/api.jar"]
