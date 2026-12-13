package com.yokai.clan.play;

import java.util.ArrayList;
import java.util.List;

/**
 * 도깨비불 룰렛 레이스 계산. 화면(frontend/src/lib/race.ts)과 한 줄씩 같은 계산을 한다.
 * 같은 시드 · 참가자 · 규칙이면 서버와 모든 화면이 같은 당첨자와 같은 결과 지문을 얻는다.
 * 기기마다 달라질 수 있는 Math.sin/cos/hypot 대신 사칙연산과 sqrt만 쓰는 함수를 쓴다.
 * 고칠 때는 race.ts 도 똑같이 고쳐야 한다(RaceSimTest 가 지문을 비교한다).
 */
public final class RaceSim {
    public static final List<String> SKILL_KEYS = List.of("push", "clone", "zhonya", "fire", "swap");

    private static final double PI = 3.141592653589793;
    private static final double HALF_PI = PI / 2;
    private static final double TAU = PI * 2;
    private static final double S3 = -1.0 / 6, S5 = 1.0 / 120, S7 = -1.0 / 5040, S9 = 1.0 / 362880, S11 = -1.0 / 39916800,
            S13 = 1.0 / 6227020800.0, S15 = -1.0 / 1307674368000.0;

    static double dsin(double x) {
        double k = Math.floor(x / TAU + 0.5);
        double r = x - k * TAU;
        if (r > HALF_PI) r = PI - r;
        else if (r < -HALF_PI) r = -PI - r;
        double r2 = r * r;
        return r * (1 + r2 * (S3 + r2 * (S5 + r2 * (S7 + r2 * (S9 + r2 * (S11 + r2 * (S13 + r2 * S15)))))));
    }

    static double dcos(double x) { return dsin(x + HALF_PI); }

    private static double len(double x, double y) { return Math.sqrt(x * x + y * y); }

    // ── 코스 ──
    record Peg(double x, double y, double r, double k, boolean bump) {}
    static final class Wall { double ax, ay, bx, by, e; Wall(double ax, double ay, double bx, double by, double e) { this.ax = ax; this.ay = ay; this.bx = bx; this.by = by; this.e = e; } }
    static final class Spinner { double x, y, len, a, w, th; Spinner(double x, double y, double len, double a, double w, double th) { this.x = x; this.y = y; this.len = len; this.a = a; this.w = w; this.th = th; } }

    static final class Course {
        double D, B, CL, CR, W, H, FINISH;
        List<Peg> pegs = new ArrayList<>();
        List<Wall> walls = new ArrayList<>();
        List<Spinner> spinners = new ArrayList<>();
    }

    static final Course COURSE = makeCourse();

    private static Course makeCourse() {
        Course C = new Course();
        final double D = 2550, B = 150;
        List<double[]> pegs = new ArrayList<>(); // x, y, r, k, bump
        List<Wall> walls = C.walls;
        List<Spinner> spinners = C.spinners;
        for (int row = 0; row < 8; row++) { int y = 250 + row * 46, off = row % 2 != 0 ? 28 : 0; for (int x = 40 + off; x <= 700; x += 56) pegs.add(new double[]{x, y, 6, 0.4, 0}); }
        pegs.add(new double[]{255, 750, 18, 1.2, 1});
        pegs.add(new double[]{465, 750, 18, 1.2, 1});
        for (int[] p : new int[][]{{180, 1720}, {540, 1720}, {360, 1810}, {110, 1900}, {610, 1900}, {360, 1990}}) pegs.add(new double[]{p[0], p[1], 22, 1.15, 1});
        walls.add(new Wall(0, 800, 180, 850, 0));
        walls.add(new Wall(720, 800, 540, 850, 0));
        spinners.add(new Spinner(150, 690, 130, 0, 2.2, 0));
        spinners.add(new Spinner(360, 690, 130, 0.8, -2.2, 0));
        spinners.add(new Spinner(570, 690, 130, 1.6, 2.2, 0));
        spinners.add(new Spinner(210, 2220, 240, 0.3, 1.3, 0));
        spinners.add(new Spinner(510, 2400, 240, 1.2, -1.3, 0));
        spinners.add(new Spinner(210, 2580, 240, 2.0, 1.3, 0));
        for (int row = 0; row < 6; row++) {
            int y = 2160 + row * 90;
            for (int x = row % 2 != 0 ? 420 : 470; x <= 690; x += 100) pegs.add(new double[]{x, y, 7, 0.5, 0});
            for (int x = row % 2 != 0 ? 30 : 60; x <= 120; x += 100) pegs.add(new double[]{x, y + 45, 7, 0.5, 0});
        }
        walls.add(new Wall(360, 2790, 360, 3440, 0));
        walls.add(new Wall(0, 2900, 290, 2960, 0));
        walls.add(new Wall(360, 3040, 70, 3100, 0));
        walls.add(new Wall(0, 3180, 290, 3240, 0));
        walls.add(new Wall(360, 3320, 70, 3380, 0));
        for (int[] p : new int[][]{{450, 2900}, {630, 2900}, {540, 2990}, {450, 3080}, {630, 3080}, {540, 3170}, {450, 3260}, {630, 3260}, {540, 3350}}) pegs.add(new double[]{p[0], p[1], 17, 1.1, 1});
        for (int row = 0; row < 11; row++) { int y = 3520 + row * 44, off = row % 2 != 0 ? 24 : 0; for (int x = 30 + off; x <= 690; x += 48) pegs.add(new double[]{x, y, 8, 0.45, 0}); }
        guard(walls, 250, 8, 46, 0, 40, 68); guard(walls, 250, 8, 46, 720, 656, 684);
        guard(walls, 3520, 11, 44, 0, 30, 54); guard(walls, 3520, 11, 44, 720, 654, 678);
        walls.add(new Wall(0, 4050, 120, 4110, 0));
        walls.add(new Wall(720, 4050, 600, 4110, 0));
        int[][] bigY = {{4180}, {4330}, {4480}};
        int[][] bigX = {{150, 290, 430, 570}, {80, 220, 360, 500, 640}, {150, 290, 430, 570}};
        for (int i = 0; i < 3; i++) for (int x : bigX[i]) pegs.add(new double[]{x, bigY[i][0], 30, 1.15, 1});
        final double CL = 316, CR = 404;
        double[][] o = {{0, 2070, CL, 2240}, {720, 2070, CR, 2240}, {CL, 2240, CL, 2700 + B}, {CR, 2240, CR, 2700 + B}};
        for (double[] w : o) walls.add(new Wall(w[0], w[1] + D, w[2], w[3] + D, 0));
        spinners.add(new Spinner(270, 2440 + D, 400, 0, -0.5, 8));
        final double P = 780, S = P * 2, MOVE = S - 740;
        for (double[] p : pegs) if (p[1] >= 1600) p[1] = p[1] + MOVE;
        for (Wall w : walls) { if (w.ay >= 1600) w.ay = w.ay + MOVE; if (w.by >= 1600) w.by = w.by + MOVE; }
        for (Spinner sp : spinners) if (sp.y >= 1600) sp.y = sp.y + MOVE;
        pat(walls, 860, false);
        pat(walls, 860 + P, true);
        for (double[] p : pegs) C.pegs.add(new Peg(p[0], p[1], p[2], p[3], p[4] != 0));
        C.D = D + MOVE; C.B = B; C.CL = CL; C.CR = CR; C.W = 720; C.H = 2760 + D + MOVE + B; C.FINISH = 2680 + D + MOVE + B;
        return C;
    }

    private static void guard(List<Wall> walls, double y0, int n, double dy, double wallX, double xa, double xb) {
        List<double[]> pts = new ArrayList<>();
        pts.add(new double[]{wallX, y0 - 50});
        for (int k = 0; k < n; k++) pts.add(new double[]{k % 2 != 0 ? xb : xa, y0 + k * dy});
        pts.add(new double[]{wallX, y0 + (n - 1) * dy + 50});
        for (int i = 0; i + 1 < pts.size(); i++) walls.add(new Wall(pts.get(i)[0], pts.get(i)[1], pts.get(i + 1)[0], pts.get(i + 1)[1], 0));
    }

    private static void pat(List<Wall> walls, double oy, boolean mir) {
        line(walls, oy, mir, new double[][]{{0, 25}, {314, 275}, {336, 539}, {303, 583}, {237, 616}, {105, 667}, {40, 726}, {0, 775}}, 0.85);
        line(walls, oy, mir, new double[][]{{435, 0}, {652, 150}}, 0.85);
        line(walls, oy, mir, new double[][]{{408, 314}, {505, 326}}, 0.9);
        line(walls, oy, mir, new double[][]{{610, 320}, {709, 308}}, 0.9);
        line(walls, oy, mir, new double[][]{{483, 424}, {628, 438}}, 0.9);
        line(walls, oy, mir, new double[][]{{720, 424}, {563, 545}, {377, 676}}, 0.85);
    }

    private static void line(List<Wall> walls, double oy, boolean mir, double[][] pts, double e) {
        for (int i = 0; i + 1 < pts.length; i++) {
            double ax = mir ? 720 - pts[i][0] : pts[i][0], bx = mir ? 720 - pts[i + 1][0] : pts[i + 1][0];
            walls.add(new Wall(ax, oy + pts[i][1], bx, oy + pts[i + 1][1], e));
        }
    }

    // ── 레이스 ──
    public record Result(int winner, int winIdx, double winT, String fingerprint, int finishedCount, int marbleCount, List<Integer> finishedOrder) {}

    private static final class Marble {
        final int o; double x, y, vx, vy, slow, flash; boolean done;
        Marble(int o, double x, double y, double vx, double vy) { this.o = o; this.x = x; this.y = y; this.vx = vx; this.vy = vy; }
    }

    private static final double R = 10.5, G = 620, SLOW_K = 0.45, SLOW_T = 1.1, SLOW_R = 70, TAIL = 1.7, MAXT = 300;
    private static final int BK = 32;

    private final Course C = COURSE;
    private final int seed;
    private int s;
    private final List<String> skills;
    private final double every;
    private final String rule;
    private final int N;
    private final List<Spinner> spinners = new ArrayList<>();
    private final List<List<Peg>> pegB = new ArrayList<>();
    private final List<List<Wall>> wallB = new ArrayList<>();
    private final int nb;
    private final List<Marble> marbles = new ArrayList<>();
    private final List<Integer> finished = new ArrayList<>();
    private double t = 0, nextSkill = 2.2, winT = 0;
    private int winner = -1, winIdx = -1, step = 0;

    /** rule: first / nth / last */
    public RaceSim(int seed, int[] counts, List<String> skills, double every, String rule, int n) {
        this.seed = seed;
        this.s = seed;
        this.skills = SKILL_KEYS.stream().filter(skills::contains).toList();
        this.every = every;
        this.rule = rule;
        this.N = n;
        for (Spinner sp : C.spinners) spinners.add(new Spinner(sp.x, sp.y, sp.len, sp.a, sp.w, sp.th));
        nb = (int) Math.ceil(C.H / BK) + 1;
        for (int i = 0; i < nb; i++) { pegB.add(new ArrayList<>()); wallB.add(new ArrayList<>()); }
        for (Peg p : C.pegs) {
            int a = (int) Math.max(0, Math.floor((p.y() - p.r() - R) / BK)), b = (int) Math.min(nb - 1, Math.floor((p.y() + p.r() + R) / BK));
            for (int i = a; i <= b; i++) pegB.get(i).add(p);
        }
        for (Wall w : C.walls) {
            int a = (int) Math.max(0, Math.floor((Math.min(w.ay, w.by) - 12) / BK)), b = (int) Math.min(nb - 1, Math.floor((Math.max(w.ay, w.by) + 12) / BK));
            for (int i = a; i <= b; i++) wallB.get(i).add(w);
        }
        List<Integer> bag = new ArrayList<>();
        for (int oi = 0; oi < counts.length; oi++) for (int i = 0; i < counts[oi]; i++) bag.add(oi);
        for (int i = bag.size() - 1; i > 0; i--) { int j = (int) Math.floor(rnd() * (i + 1)); int tmp = bag.get(i); bag.set(i, bag.get(j)); bag.set(j, tmp); }
        for (int i = 0; i < bag.size(); i++) {
            double x = 20 + (i % 30) * 23.4 + rnd() * 2;
            double y = 16 + Math.floor(i / 30.0) * 23 + rnd() * 2;
            double vx = (rnd() - 0.5) * 60;
            marbles.add(new Marble(bag.get(i), x, y, vx, 0));
        }
    }

    private double rnd() {
        s = s + 0x6D2B79F5;
        int q = (s ^ (s >>> 15)) * (1 | s);
        q = (q + (q ^ (q >>> 7)) * (61 | q)) ^ q;
        return ((q ^ (q >>> 14)) & 0xFFFFFFFFL) / 4294967296.0;
    }

    private void segHit(Marble m, double ax, double ay, double bx, double by, double thick, Spinner sp, double e) {
        double ex = bx - ax, ey = by - ay, L2 = ex * ex + ey * ey;
        double u = ((m.x - ax) * ex + (m.y - ay) * ey) / L2; u = u < 0 ? 0 : u > 1 ? 1 : u;
        double px = ax + ex * u, py = ay + ey * u;
        double dx = m.x - px, dy = m.y - py; double d = len(dx, dy), min = R + thick;
        if (d >= min || d == 0) return;
        dx /= d; dy /= d; m.x = px + dx * min; m.y = py + dy * min;
        double sx = sp != null ? -sp.w * (py - sp.y) : 0, sy = sp != null ? sp.w * (px - sp.x) : 0;
        double rvx = m.vx - sx, rvy = m.vy - sy, vn = rvx * dx + rvy * dy;
        double k = 1 + (e != 0 ? e : 0.5);
        if (vn < 0) {
            m.vx -= k * vn * dx; m.vy -= k * vn * dy; m.vx = sx + (m.vx - sx) * 0.98; m.vy = sy + (m.vy - sy) * 0.98;
            if (e != 0) m.vx += (rnd() - 0.5) * 40;
        }
    }

    private static double cr(double ax, double ay, double bx, double by, double cx, double cy) { return (bx - ax) * (cy - ay) - (by - ay) * (cx - ax); }

    private boolean wallBetween(double x1, double y1, double x2, double y2) {
        for (double yy : new double[]{y1, y2}) {
            int bi = (int) Math.max(0, Math.min(nb - 1, Math.floor(yy / BK)));
            for (Wall w : wallB.get(bi)) {
                double d1 = cr(w.ax, w.ay, w.bx, w.by, x1, y1), d2 = cr(w.ax, w.ay, w.bx, w.by, x2, y2), d3 = cr(x1, y1, x2, y2, w.ax, w.ay), d4 = cr(x1, y1, x2, y2, w.bx, w.by);
                if (d1 * d2 < 0 && d3 * d4 < 0) return true;
                double ex = w.bx - w.ax, ey = w.by - w.ay; double u = ((x2 - w.ax) * ex + (y2 - w.ay) * ey) / (ex * ex + ey * ey); u = u < 0 ? 0 : u > 1 ? 1 : u;
                if (len(x2 - w.ax - ex * u, y2 - w.ay - ey * u) < R + 4) return true;
            }
        }
        return false;
    }

    private void skill() {
        List<Marble> live = new ArrayList<>();
        for (Marble m : marbles) if (!m.done && m.y > 60 && m.y < C.FINISH - 420) live.add(m);
        if (live.isEmpty()) return;
        Marble m = live.get((int) Math.floor(rnd() * live.size()));
        String k = skills.get((int) Math.floor(rnd() * skills.size()));
        m.flash = 0.6;
        switch (k) {
            case "push" -> {
                for (Marble o : marbles) {
                    if (o == m || o.done) continue;
                    double dx = o.x - m.x, dy = o.y - m.y, d = len(dx, dy);
                    if (d < 80 && d > 0) { double f = 520 * (1 - d / 80) + 160; o.vx += dx / d * f; o.vy += dy / d * f; }
                }
            }
            case "clone" -> {
                if (marbles.size() < 260) for (int i = 0; i < 4; i++) {
                    double a = (i / 4.0) * PI * 2 + rnd();
                    double ca = dcos(a), sa = dsin(a);
                    double cx = m.x + ca * 22, cy = m.y + sa * 22;
                    if (wallBetween(m.x, m.y, cx, cy)) { cx = m.x + ca * 2; cy = m.y + sa * 2; }
                    marbles.add(new Marble(m.o, cx, cy, m.vx + ca * 90, m.vy + sa * 90));
                }
            }
            case "zhonya" -> {
                for (Marble o : marbles) { if (o == m || o.done) continue; if (len(o.x - m.x, o.y - m.y) < SLOW_R) o.slow = SLOW_T; }
            }
            case "fire" -> m.vy += 650;
            case "swap" -> {
                List<Marble> others = new ArrayList<>();
                for (Marble o : marbles) if (!o.done && o.o != m.o) others.add(o);
                if (!others.isEmpty()) {
                    Marble o = others.get((int) Math.floor(rnd() * others.size()));
                    double tx = m.x, ty = m.y; m.x = o.x; m.y = o.y; o.x = tx; o.y = ty;
                    o.flash = 0.6;
                }
            }
            default -> { }
        }
    }

    private boolean allDone() { for (Marble o : marbles) if (!o.done) return false; return true; }

    private void sub(double dt) {
        t += dt;
        for (Spinner sp : spinners) sp.a += sp.w * dt;
        for (Marble m : marbles) {
            if (m.done) continue;
            if (m.flash > 0) m.flash -= dt;
            double k = 1; if (m.slow > 0) { m.slow -= dt; k = SLOW_K; }
            m.vy += G * dt * k;
            double sp = len(m.vx, m.vy); if (sp > 1000) { m.vx *= 1000 / sp; m.vy *= 1000 / sp; }
            m.x += m.vx * dt * k; m.y += m.vy * dt * k;
        }
        List<Marble> act = new ArrayList<>();
        for (Marble m : marbles) if (!m.done) act.add(m);
        act.sort((a, b) -> a.y < b.y ? -1 : a.y > b.y ? 1 : 0); // 안정 정렬(화면의 Array.sort 와 같은 결과)
        double D = C.D, CL = C.CL, CR = C.CR, W = C.W, H = C.H, FINISH = C.FINISH;
        for (int it = 0; it < 2; it++) {
            int n = act.size();
            for (int i = 0; i < n; i++) {
                Marble a = act.get(i);
                for (int j = i + 1; j < n; j++) {
                    Marble b = act.get(j); double dy = b.y - a.y; if (dy > 2 * R) break;
                    double dx = b.x - a.x; if (dx > 2 * R || dx < -2 * R) continue;
                    double d2 = dx * dx + dy * dy; if (d2 >= 4 * R * R) continue;
                    double d = Math.sqrt(d2); if (d == 0) d = 0.01;
                    double nx = dx / d, ny = dy / d, over = (2 * R - d) / 2;
                    a.x -= nx * over; a.y -= ny * over; b.x += nx * over; b.y += ny * over;
                    double vn = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
                    if (vn < 0) { double imp = -0.7 * vn; a.vx -= imp * nx; a.vy -= imp * ny; b.vx += imp * nx; b.vy += imp * ny; }
                }
            }
            for (Marble m : act) {
                if (m.done) continue;
                int bi = (int) Math.max(0, Math.min(nb - 1, Math.floor(m.y / BK)));
                for (Peg p : pegB.get(bi)) {
                    double dy = m.y - p.y(), min = R + p.r(); if (dy > min || dy < -min) continue;
                    double dx = m.x - p.x(); if (dx > min || dx < -min) continue;
                    double d = len(dx, dy); if (d >= min || d == 0) continue;
                    double nx = dx / d, ny = dy / d; m.x = p.x() + nx * min; m.y = p.y() + ny * min;
                    double vn = m.vx * nx + m.vy * ny;
                    if (vn < 0) { m.vx -= (1 + p.k()) * vn * nx; m.vy -= (1 + p.k()) * vn * ny; if (p.bump()) { m.vx += nx * 120; m.vy += ny * 120; } }
                    m.vx += (rnd() - 0.5) * 6;
                }
                for (Wall w : wallB.get(bi)) segHit(m, w.ax, w.ay, w.bx, w.by, 3.9, null, w.e);
                for (Spinner sp : spinners) {
                    if (Math.abs(m.y - sp.y) > sp.len / 2 + 12) continue;
                    double c = dcos(sp.a) * sp.len / 2, s2 = dsin(sp.a) * sp.len / 2;
                    segHit(m, sp.x - c, sp.y - s2, sp.x + c, sp.y + s2, sp.th != 0 ? sp.th : 4, sp, 0);
                }
                if (m.x < R) { m.x = R; if (m.vx < 0) m.vx *= -0.5; }
                if (m.x > W - R) { m.x = W - R; if (m.vx > 0) m.vx *= -0.5; }
                if (m.y < R) { m.y = R; if (m.vy < 0) m.vy = 0; }
                if (m.y > H - R) { m.y = H - R; if (m.vy > 0) m.vy *= -0.3; }
                if (m.y > 2070 + D) {
                    double lo = CL + R, hi = CR - R;
                    if (m.y < 2240 + D) { double k = (m.y - 2070 - D) / 170; lo = CL * k + R; hi = 720 - (720 - CR) * k - R; }
                    if (m.x < lo) { m.x = lo; if (m.vx < 0) m.vx = 0; }
                    if (m.x > hi) { m.x = hi; if (m.vx > 0) m.vx = 0; }
                }
                if (m.y > FINISH && m.x > CL - 4 && m.x < CR + 4) {
                    m.done = true; finished.add(m.o);
                    int k = finished.size();
                    if (winner < 0) {
                        boolean win = ("first".equals(rule) && k == 1) || ("nth".equals(rule) && (k == N || (k < N && allDone()))) || ("last".equals(rule) && allDone());
                        if (win) { winner = m.o; winIdx = k - 1; winT = t; }
                    }
                }
            }
        }
    }

    /** 끝까지 계산해 결과를 돌려준다 */
    public Result run() {
        boolean done = false;
        while (!done) {
            for (int i = 0; i < 4; i++) sub(1.0 / 240);
            step++;
            if (t >= nextSkill && !skills.isEmpty() && winner < 0) { skill(); nextSkill = t + every; }
            if ((winner >= 0 && t > winT + TAIL) || t >= MAXT) done = true;
        }
        if (winner < 0) {
            int best = -1; double by = -1;
            for (int i = 0; i < marbles.size(); i++) { Marble m = marbles.get(i); if (!m.done && m.y > by) { by = m.y; best = i; } }
            if (best < 0 && !finished.isEmpty()) { winner = finished.get(finished.size() - 1); winIdx = finished.size() - 1; }
            else if (best >= 0) winner = marbles.get(best).o;
            winT = t;
        }
        int h = 0x811c9dc5;
        int[] mixes = new int[finished.size() + 6];
        int q = 0;
        mixes[q++] = seed; mixes[q++] = seed >> 8;
        for (int f : finished) mixes[q++] = f;
        mixes[q++] = winner + 1; mixes[q++] = winIdx; mixes[q++] = winIdx >> 8;
        for (int i = 0; i < q; i++) { h ^= mixes[i] & 0xff; h = h * 0x01000193; }
        String hex = ("00000000" + Integer.toHexString(h).toUpperCase());
        hex = hex.substring(hex.length() - 8);
        return new Result(winner, winIdx, winT, hex.substring(0, 4) + "-" + hex.substring(4), finished.size(), marbles.size(), List.copyOf(finished));
    }
}
