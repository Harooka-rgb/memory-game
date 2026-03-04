import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ConfigProvider,
  theme,
  Layout,
  Card,
  Button,
  Typography,
  Row,
  Col,
  Space,
  Statistic,
  Modal,
  Divider,
  Tag,
  message,
} from "antd";
import type { ThemeConfig } from "antd";
import {
  RotateCcw,
  Play,
  Timer,
  MousePointerClick,
  Trophy,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Lock,
  Shield,
  Zap,
  Flame,
  Leaf,
  Cloud,
  Star,
  Heart,
  Gem,
  Crown,
  Rocket,
  Bug,
  Cpu,
  Database,
  Code,
  Wand2,
} from "lucide-react";
import "antd/dist/reset.css";

// Тип карточки
type Tile = {
  id: string;        // уникальный id конкретной карточки
  pairId: string;    // id пары (две карточки имеют один pairId)
  iconKey: IconKey;  // какая иконка
  state: "hidden" | "visible" | "matched";
};

type IconKey =
  | "shield"
  | "zap"
  | "flame"
  | "leaf"
  | "cloud"
  | "star"
  | "heart"
  | "gem"
  | "crown"
  | "rocket"
  | "bug"
  | "cpu"
  | "database"
  | "code"
  | "wand"
  | "lock";

const iconMap: Record<IconKey, React.ReactNode> = {
  shield: <Shield size={28} />,
  zap: <Zap size={28} />,
  flame: <Flame size={28} />,
  leaf: <Leaf size={28} />,
  cloud: <Cloud size={28} />,
  star: <Star size={28} />,
  heart: <Heart size={28} />,
  gem: <Gem size={28} />,
  crown: <Crown size={28} />,
  rocket: <Rocket size={28} />,
  bug: <Bug size={28} />,
  cpu: <Cpu size={28} />,
  database: <Database size={28} />,
  code: <Code size={28} />,
  wand: <Wand2 size={28} />,
  lock: <Lock size={28} />,
};

const iconPool: IconKey[] = [
  "shield",
  "zap",
  "flame",
  "leaf",
  "cloud",
  "star",
  "heart",
  "gem",
  "crown",
  "rocket",
  "bug",
  "cpu",
  "database",
  "code",
  "wand",
  "lock",
];

// Утилиты
const shuffle = <T,>(arr: T[]): T[] => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const makeDeck = (pairs: number): Tile[] => {
  const chosen = shuffle(iconPool).slice(0, pairs);
  const tiles: Tile[] = [];

  chosen.forEach((iconKey, idx) => {
    const pairId = `pair-${idx}-${iconKey}`;
    tiles.push(
      { id: `${pairId}-a`, pairId, iconKey, state: "hidden" },
      { id: `${pairId}-b`, pairId, iconKey, state: "hidden" }
    );
  });

  return shuffle(tiles);
};

const { Header, Content } = Layout;
const { Title, Text } = Typography;

const antdTheme: ThemeConfig = {
  algorithm: theme.darkAlgorithm,
  token: {
    colorBgLayout: "#0b0f17",
    colorBgContainer: "#0f1624",
    colorBorderSecondary: "rgba(255,255,255,0.10)",
    colorText: "rgba(255,255,255,0.92)",
    colorTextSecondary: "rgba(255,255,255,0.65)",
    borderRadiusLG: 16,
  },
};

const GRID_COLS = 4;     // 4x4
const PAIRS = 8;         // 8 пар = 16 карточек
const FLIP_BACK_MS = 700;

export default function App() {
  const [deck, setDeck] = useState<Tile[]>(() => makeDeck(PAIRS));
  const [started, setStarted] = useState(false);
  const [moves, setMoves] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [locked, setLocked] = useState(false);
  const [resultOpen, setResultOpen] = useState(false);

  const timerRef = useRef<number | null>(null);

  const matchedCount = useMemo(
    () => deck.filter((t) => t.state === "matched").length,
    [deck]
  );

  const allMatched = matchedCount === deck.length;

  const visibleTiles = useMemo(
    () => deck.filter((t) => t.state === "visible"),
    [deck]
  );

  // Таймер
  useEffect(() => {
    if (!started || allMatched) return;

    timerRef.current = window.setInterval(() => {
      setSeconds((s) => s + 1);
    }, 1000);

    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      timerRef.current = null;
    };
  }, [started, allMatched]);

  // Финиш
  useEffect(() => {
    if (!started) return;
    if (!allMatched) return;

    if (timerRef.current) window.clearInterval(timerRef.current);
    timerRef.current = null;

    setResultOpen(true);
  }, [allMatched, started]);

  const resetGame = () => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    timerRef.current = null;

    setDeck(makeDeck(PAIRS));
    setStarted(false);
    setMoves(0);
    setSeconds(0);
    setLocked(false);
    setResultOpen(false);
    message.success({
      content: "Новая игра запущена",
      icon: <CheckCircle2 size={18} />,
    });
  };

  const startGame = () => {
    if (started) return;
    setStarted(true);
    message.info({
      content: "Игра началась",
      icon: <Play size={18} />,
    });
  };

  const reveal = (tileId: string) => {
    setDeck((prev) =>
      prev.map((t) => (t.id === tileId ? { ...t, state: "visible" } : t))
    );
  };

  const hideTwo = (aId: string, bId: string) => {
    setDeck((prev) =>
      prev.map((t) =>
        t.id === aId || t.id === bId ? { ...t, state: "hidden" } : t
      )
    );
  };

  const matchTwo = (pairId: string) => {
    setDeck((prev) =>
      prev.map((t) => (t.pairId === pairId ? { ...t, state: "matched" } : t))
    );
  };

  const onTileClick = (tile: Tile) => {
    if (!started) {
      startGame();
    }
    if (locked) return;
    if (tile.state === "matched" || tile.state === "visible") return;

    // Нельзя открыть больше двух
    if (visibleTiles.length >= 2) return;

    reveal(tile.id);

    // Если это второй открытый — проверяем пару
    const afterReveal = [...visibleTiles, { ...tile, state: "visible" as const }];

    if (afterReveal.length === 2) {
      setMoves((m) => m + 1);

      const [t1, t2] = afterReveal;
      if (t1.pairId === t2.pairId) {
        matchTwo(t1.pairId);
      } else {
        setLocked(true);
        window.setTimeout(() => {
          hideTwo(t1.id, t2.id);
          setLocked(false);
        }, FLIP_BACK_MS);
      }
    }
  };

  const formatTime = (s: number) => {
    const mm = Math.floor(s / 60);
    const ss = s % 60;
    const mStr = String(mm).padStart(2, "0");
    const sStr = String(ss).padStart(2, "0");
    return `${mStr}:${sStr}`;
  };

  return (
    <ConfigProvider theme={antdTheme}>
      <Layout style={{ minHeight: "100vh" }}>
        <Header
          style={{
            background: "rgba(15,22,36,0.85)",
            borderBottom: "1px solid rgba(255,255,255,0.08)",
            backdropFilter: "blur(8px)",
            position: "sticky",
            top: 0,
            zIndex: 10,
          }}
        >
          <div
            style={{
              maxWidth: 980,
              margin: "0 auto",
              height: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 16,
            }}
          >
            <Space align="center" size={10}>
              <HelpCircle size={20} />
              <Title level={4} style={{ margin: 0 }}>
                Memory Game
              </Title>
              <Tag
                color="geekblue"
                style={{ borderRadius: 999, marginInlineStart: 6 }}
              >
                Dark UI
              </Tag>
            </Space>

            <Space size={14}>
              <Space size={8}>
                <Timer size={18} />
                <Text style={{ color: "rgba(255,255,255,0.85)" }}>
                  {formatTime(seconds)}
                </Text>
              </Space>

              <Space size={8}>
                <MousePointerClick size={18} />
                <Text style={{ color: "rgba(255,255,255,0.85)" }}>{moves}</Text>
              </Space>

              <Button
                onClick={resetGame}
                icon={<RotateCcw size={18} />}
                type="default"
              >
                Reset
              </Button>
            </Space>
          </div>
        </Header>

        <Content style={{ padding: "28px 16px" }}>
          <div style={{ maxWidth: 980, margin: "0 auto" }}>
            <Row gutter={[16, 16]}>
              <Col xs={24} md={8}>
                <Card
                  title="Статистика"
                  bordered
                  style={{
                    background: "rgba(15,22,36,0.92)",
                    borderColor: "rgba(255,255,255,0.08)",
                    borderRadius: 16,
                  }}
                >
                  <Space direction="vertical" style={{ width: "100%" }} size={14}>
                    <Statistic
                      title={
                        <Space size={8}>
                          <Timer size={16} />
                          <span>Время</span>
                        </Space>
                      }
                      value={formatTime(seconds)}
                      valueStyle={{ fontSize: 22 }}
                    />
                    <Statistic
                      title={
                        <Space size={8}>
                          <MousePointerClick size={16} />
                          <span>Ходы</span>
                        </Space>
                      }
                      value={moves}
                      valueStyle={{ fontSize: 22 }}
                    />
                    <Divider style={{ margin: "8px 0" }} />
                    <Statistic
                      title={
                        <Space size={8}>
                          <Trophy size={16} />
                          <span>Найдено</span>
                        </Space>
                      }
                      value={`${matchedCount / 2} / ${deck.length / 2}`}
                      valueStyle={{ fontSize: 22 }}
                    />

                    <Divider style={{ margin: "8px 0" }} />

                    <Space direction="vertical" size={8} style={{ width: "100%" }}>
                      <Text type="secondary">
                        Правила: открывай по две карточки, ищи одинаковые иконки.
                      </Text>

                      <Button
                        type="primary"
                        block
                        icon={<Play size={18} />}
                        disabled={started}
                        onClick={startGame}
                      >
                        Start
                      </Button>

                      <Button
                        block
                        icon={locked ? <Lock size={18} /> : <CheckCircle2 size={18} />}
                        disabled
                      >
                        {locked ? "Проверка пары" : "Готов к ходу"}
                      </Button>
                    </Space>
                  </Space>
                </Card>
              </Col>

              <Col xs={24} md={16}>
                <Card
                  title="Поле"
                  bordered
                  style={{
                    background: "rgba(15,22,36,0.92)",
                    borderColor: "rgba(255,255,255,0.08)",
                    borderRadius: 16,
                  }}
                >
                  <Row gutter={[12, 12]}>
                    {deck.map((tile) => (
                      <Col key={tile.id} span={24 / GRID_COLS}>
                        <Button
                          onClick={() => onTileClick(tile)}
                          disabled={tile.state === "matched" || locked}
                          style={{
                            width: "100%",
                            height: 86,
                            borderRadius: 16,
                            border: "1px solid rgba(255,255,255,0.10)",
                            background:
                              tile.state === "hidden"
                                ? "rgba(255,255,255,0.04)"
                                : tile.state === "visible"
                                ? "rgba(64, 150, 255, 0.14)"
                                : "rgba(82, 196, 26, 0.14)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            transition: "transform 120ms ease, background 160ms ease",
                          }}
                          onMouseDown={(e) => {
                            (e.currentTarget.style.transform = "scale(0.98)");
                          }}
                          onMouseUp={(e) => {
                            (e.currentTarget.style.transform = "scale(1)");
                          }}
                        >
                          {tile.state === "hidden" ? (
                            <HelpCircle size={24} />
                          ) : (
                            <span style={{ display: "inline-flex" }}>
                              {iconMap[tile.iconKey]}
                            </span>
                          )}
                        </Button>
                      </Col>
                    ))}
                  </Row>

                  <Divider style={{ margin: "16px 0 10px" }} />

                  <Space>
                    {allMatched ? (
                      <Tag
                        color="green"
                        style={{
                          borderRadius: 999,
                          padding: "6px 12px",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 8,
                        }}
                      >
                        <CheckCircle2 size={16} />
                        Завершено
                      </Tag>
                    ) : (
                      <Tag
                        color="blue"
                        style={{
                          borderRadius: 999,
                          padding: "6px 12px",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 8,
                        }}
                      >
                        <HelpCircle size={16} />
                        Идёт игра
                      </Tag>
                    )}
                  </Space>
                </Card>
              </Col>
            </Row>
          </div>
        </Content>

        <Modal
          open={resultOpen}
          onCancel={() => setResultOpen(false)}
          onOk={() => {
            setResultOpen(false);
            resetGame();
          }}
          okText="Новая игра"
          cancelText="Закрыть"
          title={
            <Space size={10}>
              <Trophy size={18} />
              <span>Результат</span>
            </Space>
          }
        >
          <Space direction="vertical" size={12} style={{ width: "100%" }}>
            <Alert
              type="success"
              showIcon
              icon={<CheckCircle2 size={18} />}
              message="Вы нашли все пары"
            />
            <Row gutter={12}>
              <Col span={12}>
                <Card size="small">
                  <Space size={8}>
                    <Timer size={16} />
                    <Text>Время</Text>
                  </Space>
                  <div style={{ marginTop: 6 }}>
                    <Text strong style={{ fontSize: 18 }}>
                      {formatTime(seconds)}
                    </Text>
                  </div>
                </Card>
              </Col>
              <Col span={12}>
                <Card size="small">
                  <Space size={8}>
                    <MousePointerClick size={16} />
                    <Text>Ходы</Text>
                  </Space>
                  <div style={{ marginTop: 6 }}>
                    <Text strong style={{ fontSize: 18 }}>
                      {moves}
                    </Text>
                  </div>
                </Card>
              </Col>
            </Row>
            <Alert
              type="info"
              showIcon
              icon={<XCircle size={18} />}
              message="Нажмите «Новая игра», чтобы перетасовать поле заново"
            />
          </Space>
        </Modal>
      </Layout>
    </ConfigProvider>
  );
}

export function Alert({
  type,
  message,
  icon,
}: {
  type: "success" | "info" | "error";
  message: React.ReactNode;
  icon: React.ReactNode;
}) {
  const colorMap = {
    success: "#52c41a",
    info: "#1890ff",
    error: "#ff4d4f",
  };
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "10px 16px",
        borderRadius: 12,
        background: colorMap[type] + "20",
        border: `1px solid ${colorMap[type]}40`,
      }}
    >
      {icon}
      <span>{message}</span>
    </div>
  );
}