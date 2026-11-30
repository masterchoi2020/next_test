
"use client";

import { useMemo, useState } from "react";
import type { ChangeEvent, FocusEvent } from "react";

// 원화 표시
const formatWon = (value: number) => {
  return new Intl.NumberFormat("ko-KR").format(value) + "원";
};

// 입력값 천 단위 쉼표 처리 (숫자 이외 문자는 제거)
const formatNumber = (value: string) => {
  const number = value.replace(/[^0-9]/g, "");

  if (!number) return "";

  return Number(number).toLocaleString("ko-KR");
};

// 쉼표 제거 후 숫자 변환
const parseNumber = (value: string) => {
  return Number(value.replace(/,/g, "")) || 0;
};

export default function Home() {
  const [asset, setAsset] = useState("");
  const [buyPrice, setBuyPrice] = useState("");
  const [stopPrice, setStopPrice] = useState("");

  // [수정 1] 손실 허용 비율 추가 (기본값 1%)
  const [riskPercent, setRiskPercent] = useState("1");

  // 입력창 클릭 시 기존 값은 유지하고 전체 선택 (바로 덮어쓰기 가능)
  const handleFocus = (e: FocusEvent<HTMLInputElement>) => {
    e.target.select();
  };

  // 입력값 변경 시 쉼표 적용하여 state 저장
  const handleChange =
    (setValue: (value: string) => void) =>
    (e: ChangeEvent<HTMLInputElement>) => {
      setValue(formatNumber(e.target.value));
    };

  // state가 바뀔 때마다 브라우저에서 즉시 계산 (서버 불필요)
  const result = useMemo(() => {
    const assetAmount = parseNumber(asset);
    const buy = parseNumber(buyPrice);
    const stop = parseNumber(stopPrice);

    // [수정 1] 사용자가 설정한 손실 허용 비율 적용
    const percent = Math.max(0, Number(riskPercent) || 0);

    // 최대 손실 가능 금액 (기본 1%, 사용자 설정 가능)
    const maxLoss = Math.floor(assetAmount * (percent / 100));

    // 1주당 리스크
    const risk = buy - stop;

    // 매수 가능 수량
    const quantity =
      assetAmount > 0 && buy > 0 && stop >= 0 && risk > 0
        ? Math.floor(maxLoss / risk)
        : 0;

    const totalInvestment = quantity * buy;
    const totalRisk = quantity * risk;

    // [수정 3] 매수가 대비 손절률 계산 (항상 음수)
    const actualLossPercent =
      buy > 0 && stop >= 0
        ? ((stop - buy) / buy) * 100
        : 0;

    return {
      maxLoss,
      risk,
      quantity,
      totalInvestment,
      totalRisk,
      actualLossPercent,
    };
  }, [asset, buyPrice, stopPrice, riskPercent]);

  return (
    <main className="min-h-screen px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-3xl">
        {/* Header */}
        <header className="mb-10 text-center">

          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            주식 매수 수량 계산기(자금 관리)
          </h1>

          <p className="mt-3 text-sm text-slate-500 sm:text-base">
            투자 자산과 손절 가격을 기준으로
            <br className="sm:hidden" />
            안전한 매수 가능 수량을 계산합니다.
          </p>
        </header>

        {/* Calculator */}
        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xl shadow-slate-200/50 sm:p-8">
          <div className="mb-7 flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">투자 정보 입력</h2>

            {/* [수정] 클릭하면 기본값 1을 자동으로 지우고 새 값 입력 */}
            <div className="flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-2">
              <span className="text-xs font-semibold text-slate-500">
                RISK
              </span>
              <input
                type="number"
                min="0"
                step="0.1"
                value={riskPercent}
                onFocus={(e) => {
                  // 최초 클릭 시 기존 기본값 1을 지움
                  if (riskPercent === "1") {
                    setRiskPercent("");
                  }
                  e.target.select();
                }}
                onChange={(e) => setRiskPercent(e.target.value)}
                onBlur={() => {
                  // 아무 값도 입력하지 않고 벗어나면 기본값 1% 복원
                  if (riskPercent === "") {
                    setRiskPercent("1");
                  }
                }}
                className="w-12 bg-transparent text-right text-sm font-bold text-blue-600 outline-none"
                aria-label="손실 허용 비율"
              />
              <span className="text-sm font-semibold text-slate-500">%</span>
            </div>
          </div>

          <div className="space-y-6">
            {/* Asset */}
            <div>
              <label
                htmlFor="asset"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                01. 총 투자 자산
              </label>

              {/* [수정 2] 모바일에서도 투자 자산과 최대 손실 금액을 가로로 배치 */}
              <div className="grid grid-cols-[minmax(0,1fr)_minmax(85px,120px)] gap-2 sm:grid-cols-[1fr_180px]">
                <div className="relative min-w-0">
                  <input
                    id="asset"
                    type="text"
                    inputMode="numeric"
                    value={asset}
                    onFocus={handleFocus}
                    onChange={handleChange(setAsset)}
                    placeholder="예: 1,000,000"
                    className="input-field"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-slate-400">
                    원
                  </span>
                </div>

                {/* [수정] MaxLoss 금액과 원을 한 줄로 표시 */}
                <div className="min-w-0 rounded-xl border border-blue-100 bg-blue-50 px-2 py-3 sm:px-4">
                  <p className="text-xs font-medium text-blue-500 whitespace-nowrap">
                    MaxLoss ({riskPercent || 0}%)
                  </p>
                  <p className="mt-1 text-sm font-bold text-blue-700 sm:text-lg whitespace-nowrap">
                    {formatWon(result.maxLoss)}
                  </p>
                </div>
              </div>
            </div>

            {/* Buy Price */}
            <div>
              <label
                htmlFor="buyPrice"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                02. 매수 가격
              </label>

              <div className="relative">
                <input
                  id="buyPrice"
                  type="text"
                  inputMode="numeric"
                  value={buyPrice}
                  onFocus={handleFocus}
                  onChange={handleChange(setBuyPrice)}
                  placeholder="예: 12,000"
                  className="input-field"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-slate-400">
                  원
                </span>
              </div>
            </div>

            {/* Stop Price */}
            <div>
              <label
                htmlFor="stopPrice"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                03. 손절 가격
              </label>

              <div className="relative">
                <input
                  id="stopPrice"
                  type="text"
                  inputMode="numeric"
                  value={stopPrice}
                  onFocus={handleFocus}
                  onChange={handleChange(setStopPrice)}
                  placeholder="예: 10,000"
                  className="input-field"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-slate-400">
                  원
                </span>
              </div>
            </div>
          </div>

          {/* Risk */}
          <div className="mt-8 rounded-2xl bg-slate-50 p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-600">
                  04. 1주당 리스크
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  매수 가격 - 손절 가격
                </p>
              </div>

              <p
                className={`text-xl font-bold ${
                  result.risk > 0 ? "text-rose-600" : "text-slate-400"
                }`}
              >
                {formatWon(result.risk)}
              </p>
            </div>
          </div>

          {/* Result */}
          <div className="mt-6 rounded-2xl bg-slate-900 p-6 text-white sm:p-8">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-300">
                최종 매수 가능 수량
              </p>
              <span className="rounded-lg bg-white/10 px-3 py-1 text-xs text-slate-300">
                CALCULATED RESULT
              </span>
            </div>

            <div className="mt-5 flex items-baseline gap-2">
              <span className="text-5xl font-bold tracking-tight text-white">
                {result.quantity.toLocaleString("ko-KR")}
              </span>
              <span className="text-lg text-slate-300">주</span>
            </div>

            {buyPrice && stopPrice && result.risk <= 0 && (
              <p className="mt-3 text-sm text-rose-300">
                손절 가격은 매수 가격보다 낮아야 합니다.
              </p>
            )}

            {result.risk > 0 && result.maxLoss < result.risk && (
              <p className="mt-3 text-sm text-amber-300">
                현재 리스크 기준으로 매수 가능한 수량은 0주입니다.
              </p>
            )}

            <div className="my-6 h-px bg-white/10" />

            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-slate-400">총 매수 금액</p>
                <p className="mt-2 text-lg font-semibold">
                  {formatWon(result.totalInvestment)}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-400">예상 최대 손실 금액</p>

                {/* [수정 3] 예상 손실 금액 옆에 매수가 대비 손실률 표시 */}
                <p className="mt-2 text-lg font-semibold text-rose-300">
                  {formatWon(result.totalRisk)} ({result.risk > 0 && buyPrice && stopPrice 
                  ? result.actualLossPercent.toFixed(2) + "%"
                  : "0.00%"})
                </p>
              </div>
            </div>
          </div>

          {/* Formula */}
          <div className="mt-6 rounded-xl border border-slate-200 p-5">
            <h3 className="text-sm font-bold text-slate-700">계산 방식</h3>

            <div className="mt-4 space-y-3 text-sm text-slate-500">
              <div className="flex justify-between gap-3">
                <span>최대 손실 가능 금액</span>
                <span className="font-semibold text-slate-700">
                  자산 × {riskPercent || 0}%
                </span>
              </div>

              <div className="flex justify-between gap-3">
                <span>1주당 리스크</span>
                <span className="font-semibold text-slate-700">
                  매수 가격 - 손절 가격
                </span>
              </div>

              <div className="flex justify-between gap-3">
                <span>매수 가능 수량</span>
                <span className="font-semibold text-slate-700">
                  최대 손실 금액 ÷ 리스크
                </span>
              </div>
            </div>
          </div>
        </section>

        <footer className="mt-8 text-center text-xs leading-relaxed text-slate-400">
          본 계산기는 입력된 가격을 기준으로 한 참고용 계산 도구입니다.
          <br />
          실제 거래에서는 수수료, 세금, 슬리피지 및 가격 변동이 발생할 수 있습니다.
        </footer>
      </div>
    </main>
  );
}
