import { revenuePoints } from "@/lib/data";

export default function RevenueChart() {
  const width = 560;
  const height = 170;
  const padX = 14;
  const padY = 18;
  const max = 100;

  const points = revenuePoints.map((point, index) => ({
    x: padX + (index * (width - padX * 2)) / (revenuePoints.length - 1),
    y: height - padY - (point.value / max) * (height - padY * 2),
  }));

  const line = points
    .map((point, index) => `${index === 0 ? "M" : "L"}${point.x} ${point.y}`)
    .join(" ");

  const area = `${line} L${points[points.length - 1].x} ${height - padY} L${points[0].x} ${height - padY} Z`;

  return (
    <div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-40 w-full"
        role="img"
        aria-label="Revenue trend over the last six months"
      >
        <defs>
          <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#c08e2e" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#c08e2e" stopOpacity="0" />
          </linearGradient>
        </defs>

        {[0, 1, 2, 3].map((row) => {
          const y = padY + (row * (height - padY * 2)) / 3;
          return (
            <line
              key={row}
              x1={padX}
              x2={width - padX}
              y1={y}
              y2={y}
              stroke="#eee5d6"
              strokeWidth="1"
              strokeDasharray="4 5"
            />
          );
        })}

        <path d={area} fill="url(#revenueFill)" />
        <path
          d={line}
          fill="none"
          stroke="#b8862a"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {points.map((point, index) => (
          <circle
            key={index}
            cx={point.x}
            cy={point.y}
            r={index === points.length - 1 ? 4.5 : 3}
            fill={index === points.length - 1 ? "#b8862a" : "#f7f2e8"}
            stroke="#b8862a"
            strokeWidth="2"
          />
        ))}
      </svg>

      <div className="mt-1 flex justify-between px-1 text-[9px] text-[#a3947f]">
        {revenuePoints.map((point) => (
          <span key={point.month}>{point.month}</span>
        ))}
      </div>
    </div>
  );
}
