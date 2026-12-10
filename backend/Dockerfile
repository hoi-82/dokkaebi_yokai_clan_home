# ── 빌드 ──
FROM gradle:8.14-jdk21 AS build
WORKDIR /src
# 네트워크가 잠깐 실패해도 다시 시도한다 (요청마다 재시도 + 전체 빌드 3번까지)
ENV GRADLE_OPTS="-Dorg.gradle.internal.repository.max.retries=5 -Dorg.gradle.internal.repository.initial.backoff=2000"
COPY settings.gradle build.gradle ./
RUN for i in 1 2 3; do gradle dependencies -q --no-daemon > /dev/null && break; echo "의존성 받기 재시도 $i"; sleep 10; done; true
COPY src ./src
RUN for i in 1 2 3; do gradle bootJar -q --no-daemon && break; echo "빌드 재시도 $i"; sleep 10; done; test -f build/libs/app.jar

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
