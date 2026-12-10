# ── 빌드 ──
FROM gradle:8.14-jdk21 AS build
WORKDIR /src
COPY settings.gradle build.gradle ./
RUN gradle dependencies -q --no-daemon > /dev/null 2>&1 || true
COPY src ./src
RUN gradle bootJar -q --no-daemon

# ── 실행 (ARM64 / AMD64 공통) ──
FROM eclipse-temurin:21-jre-noble
RUN apt-get update \
 && apt-get install -y --no-install-recommends tesseract-ocr tesseract-ocr-kor tesseract-ocr-eng \
 && rm -rf /var/lib/apt/lists/*
RUN useradd -r -u 1001 app
WORKDIR /app
COPY --from=build /src/build/libs/app.jar app.jar
USER app
# 기본값은 무료 서버(메모리 512MB) 기준. 서버가 넉넉하면 JAVA_OPTS 로 늘린다.
ENV TZ=Asia/Seoul \
    JAVA_OPTS="-XX:+UseSerialGC -Xmx224m -Xss512k -XX:MaxMetaspaceSize=160m -XX:ReservedCodeCacheSize=64m -XX:TieredStopAtLevel=1"
# Render 는 PORT 환경변수로 포트를 알려 준다 (없으면 8080)
EXPOSE 8080
ENTRYPOINT ["sh", "-c", "exec java $JAVA_OPTS -jar app.jar"]
