/**
 * Utilidades para cálculos de AMM (Automated Market Maker)
 */

/**
 * Calcula el output usando la fórmula de Constant Product AMM
 * x * y = k
 *
 * @param amountIn - Cantidad de input
 * @param reserveIn - Reserva de input
 * @param reserveOut - Reserva de output
 * @param feePercentage - Porcentaje de fee (ej: 0.25 para 0.25%)
 * @returns Cantidad de output
 */
export function getAmountOut(
  amountIn: bigint,
  reserveIn: bigint,
  reserveOut: bigint,
  feePercentage: number = 0.25,
): bigint {
  if (amountIn === BigInt(0)) return BigInt(0);
  if (reserveIn === BigInt(0) || reserveOut === BigInt(0)) return BigInt(0);

  // Aplicar fee
  const fee = feePercentage / 100;
  const amountInWithFee = (amountIn * BigInt(Math.floor((1 - fee) * 1000000))) / BigInt(1000000);

  // Fórmula: amountOut = (amountInWithFee * reserveOut) / (reserveIn + amountInWithFee)
  const numerator = amountInWithFee * reserveOut;
  const denominator = reserveIn + amountInWithFee;

  return numerator / denominator;
}

/**
 * Calcula el input requerido para obtener una cantidad específica de output
 *
 * @param amountOut - Cantidad deseada de output
 * @param reserveIn - Reserva de input
 * @param reserveOut - Reserva de output
 * @param feePercentage - Porcentaje de fee
 * @returns Cantidad de input requerida
 */
export function getAmountIn(
  amountOut: bigint,
  reserveIn: bigint,
  reserveOut: bigint,
  feePercentage: number = 0.25,
): bigint {
  if (amountOut === BigInt(0)) return BigInt(0);
  if (reserveIn === BigInt(0) || reserveOut === BigInt(0)) return BigInt(0);

  const fee = feePercentage / 100;

  // Fórmula: amountIn = (reserveIn * amountOut) / ((reserveOut - amountOut) * (1 - fee))
  const numerator = reserveIn * amountOut;
  const denominator =
    ((reserveOut - amountOut) * BigInt(Math.floor((1 - fee) * 1000000))) / BigInt(1000000);

  if (denominator === BigInt(0)) return BigInt(0);
  return numerator / denominator + BigInt(1); // +1 para redondear hacia arriba
}

/**
 * Calcula la cantidad de LP tokens a recibir
 *
 * @param amountA - Cantidad de token A depositado
 * @param amountB - Cantidad de token B depositado
 * @param reserveA - Reserva de token A
 * @param reserveB - Reserva de token B
 * @param lpSupply - Supply actual de LP tokens
 * @returns Cantidad de LP tokens a recibir
 */
export function getLPTokensOut(
  amountA: bigint,
  amountB: bigint,
  reserveA: bigint,
  reserveB: bigint,
  lpSupply: bigint,
): bigint {
  if (amountA === BigInt(0) || amountB === BigInt(0)) return BigInt(0);

  // Si es el primer depósito
  if (lpSupply === BigInt(0)) {
    // LP = sqrt(amountA * amountB) - aproximado
    const product = amountA * amountB;
    return isqrt(product);
  }

  // LP = min(amountA / reserveA, amountB / reserveB) * lpSupply
  const shareA = (amountA * lpSupply) / reserveA;
  const shareB = (amountB * lpSupply) / reserveB;

  return shareA < shareB ? shareA : shareB;
}

/**
 * Calcula las cantidades de tokens a recibir al redimir LP
 *
 * @param lpAmount - Cantidad de LP tokens a redimir
 * @param reserveA - Reserva de token A
 * @param reserveB - Reserva de token B
 * @param lpSupply - Supply actual de LP tokens
 * @returns [amountA, amountB]
 */
export function getTokensOut(
  lpAmount: bigint,
  reserveA: bigint,
  reserveB: bigint,
  lpSupply: bigint,
): [bigint, bigint] {
  if (lpAmount === BigInt(0) || lpSupply === BigInt(0)) {
    return [BigInt(0), BigInt(0)];
  }

  const share = (lpAmount * BigInt(1000000)) / lpSupply; // Multiplicar por 1000000 para precisión
  const amountA = (reserveA * share) / BigInt(1000000);
  const amountB = (reserveB * share) / BigInt(1000000);

  return [amountA, amountB];
}

/**
 * Calcula el impacto de precio para un swap
 *
 * @param amountIn - Cantidad de input
 * @param reserveIn - Reserva de input
 * @param amountOut - Cantidad de output
 * @param reserveOut - Reserva de output
 * @returns Impacto de precio en porcentaje (0-100)
 */
export function getPriceImpact(
  amountIn: bigint,
  reserveIn: bigint,
  amountOut: bigint,
  reserveOut: bigint,
): number {
  // Precio sin slippage = amountIn / amountOut
  // Precio con slippage = reserveOut / reserveIn

  if (amountOut === BigInt(0)) return 0;

  const executionPrice = Number(amountIn) / Number(amountOut);
  const spotPrice = Number(reserveOut) / Number(reserveIn);

  if (spotPrice === 0) return 0;

  const priceImpact = ((executionPrice - spotPrice) / spotPrice) * 100;
  return Math.max(0, Math.min(priceImpact, 100)); // Clamp entre 0 y 100
}

/**
 * Integer square root usando el método de Newton
 * Útil para calcular LP tokens en el primer depósito
 */
export function isqrt(n: bigint): bigint {
  if (n === BigInt(0)) return BigInt(0);

  let x = n;
  let y = (x + BigInt(1)) / BigInt(2);

  while (y < x) {
    x = y;
    y = (x + n / x) / BigInt(2);
  }

  return x;
}

/**
 * Calcula el precio actual del pool
 * @returns Precio de tokenB en términos de tokenA
 */
export function getSpotPrice(reserveA: bigint | number, reserveB: bigint | number): number {
  const numA = typeof reserveA === "number" ? reserveA : Number(reserveA);
  const numB = typeof reserveB === "number" ? reserveB : Number(reserveB);
  if (numA === 0) return 0;
  return numB / numA;
}

/**
 * Calcula el valor total del pool en términos de un token
 */
export function getPoolValue(
  reserveA: bigint | number,
  reserveB: bigint | number,
  priceTokenB: number,
): number {
  const numA = typeof reserveA === "number" ? reserveA : Number(reserveA);
  const numB = typeof reserveB === "number" ? reserveB : Number(reserveB);
  return numA + numB * priceTokenB;
}

/**
 * Calcula el porcentaje del pool que representa una posición
 */
export function getPoolShare(lpAmount: bigint | number, lpSupply: bigint | number): number {
  const numAmount = typeof lpAmount === "number" ? lpAmount : Number(lpAmount);
  const numSupply = typeof lpSupply === "number" ? lpSupply : Number(lpSupply);
  if (numSupply === 0) return 0;
  return (numAmount / numSupply) * 100;
}

/**
 * Formatea un número para mostrar
 */
export function formatNumber(
  value: number | bigint,
  decimals: number = 2,
  decimalsValue: number = 0,
): string {
  const num = typeof value === "bigint" ? Number(value) : value;

  if (decimalsValue > 0) {
    return (num / Math.pow(10, decimalsValue)).toFixed(decimals);
  }

  return num.toFixed(decimals);
}

/**
 * Convierte un porcentaje de fee a bps (basis points)
 * 1 bps = 0.01%
 */
export function feeToBps(feePercentage: number): number {
  return Math.round(feePercentage * 100);
}

/**
 * Convierte bps a porcentaje
 */
export function bpsToFee(bps: number): number {
  return bps / 100;
}

/**
 * Valida que el slippage tolerado no sea excedido
 */
export function validateSlippage(
  expectedAmountOut: bigint,
  minAmountOut: bigint,
  slippagePercentage: number,
): boolean {
  if (minAmountOut === BigInt(0)) return true;

  const minExpected =
    (expectedAmountOut * BigInt(Math.floor((1 - slippagePercentage / 100) * 1000000))) /
    BigInt(1000000);
  return minAmountOut >= minExpected;
}

/**
 * Calcula el monto mínimo de salida con slippage
 */
export function calculateMinimumAmountOut(
  expectedAmount: bigint,
  slippagePercentage: number,
): bigint {
  const slippageDecimal = slippagePercentage / 100;
  return (expectedAmount * BigInt(Math.floor((1 - slippageDecimal) * 1000000))) / BigInt(1000000);
}

// ============================================================================
// Export aliases para compatibilidad con imports en componentes
// ============================================================================

/**
 * Alias: Calcula LP tokens a recibir al depositar
 * Sobrecargado para aceptar números o bigint
 * @see getLPTokensOut
 */
export function calculateLPTokens(
  amountA: bigint | number,
  amountB: bigint | number,
  reserveA: bigint | number,
  reserveB: bigint | number,
  lpSupply: bigint | number,
): bigint | number {
  // Si todos son números, trabajar con números
  if (
    typeof amountA === "number" &&
    typeof amountB === "number" &&
    typeof reserveA === "number" &&
    typeof reserveB === "number" &&
    typeof lpSupply === "number"
  ) {
    if (amountA === 0 || amountB === 0) return 0;

    // Si es el primer depósito
    if (lpSupply === 0) {
      const product = amountA * amountB;
      return Math.floor(Math.sqrt(product));
    }

    // LP = min(amountA / reserveA, amountB / reserveB) * lpSupply
    const shareA = (amountA * lpSupply) / reserveA;
    const shareB = (amountB * lpSupply) / reserveB;

    return Math.floor(shareA < shareB ? shareA : shareB);
  }

  // Si no, convertir todo a bigint y usar la función original
  return getLPTokensOut(
    BigInt(amountA),
    BigInt(amountB),
    BigInt(reserveA),
    BigInt(reserveB),
    BigInt(lpSupply),
  );
}

/**
 * Alias: Calcula tokens a recibir al redimir LP tokens
 * Sobrecargado para aceptar números o bigint
 * @see getTokensOut
 */
export function calculateRedeemAmounts(
  lpAmount: bigint | number,
  reserveA: bigint | number,
  reserveB: bigint | number,
  lpSupply: bigint | number,
): { amountA: bigint | number; amountB: bigint | number } {
  // Si todos son números, trabajar con números
  if (
    typeof lpAmount === "number" &&
    typeof reserveA === "number" &&
    typeof reserveB === "number" &&
    typeof lpSupply === "number"
  ) {
    if (lpAmount === 0 || lpSupply === 0) {
      return { amountA: 0, amountB: 0 };
    }

    const share = (lpAmount * 1000000) / lpSupply; // Multiplicar por 1000000 para precisión
    const amountA = Math.floor((reserveA * share) / 1000000);
    const amountB = Math.floor((reserveB * share) / 1000000);

    return { amountA, amountB };
  }

  // Si no, convertir todo a bigint y usar la función original
  const [amountA, amountB] = getTokensOut(
    BigInt(lpAmount),
    BigInt(reserveA),
    BigInt(reserveB),
    BigInt(lpSupply),
  );
  return { amountA, amountB };
}

/**
 * Alias: Calcula output de swap
 * Sobrecargado para aceptar números o bigint
 * @see getAmountOut
 */
export function calculateSwapOutput(
  amountIn: bigint | number,
  reserveIn: bigint | number,
  reserveOut: bigint | number,
  feePercentage: number = 0.25,
): bigint | number {
  // Si todos son números, trabajar con números
  if (
    typeof amountIn === "number" &&
    typeof reserveIn === "number" &&
    typeof reserveOut === "number"
  ) {
    if (amountIn === 0) return 0;
    if (reserveIn === 0 || reserveOut === 0) return 0;

    // Aplicar fee
    const fee = feePercentage / 100;
    const amountInWithFee = amountIn * (1 - fee);

    // Fórmula: amountOut = (amountInWithFee * reserveOut) / (reserveIn + amountInWithFee)
    const numerator = amountInWithFee * reserveOut;
    const denominator = reserveIn + amountInWithFee;

    return Math.floor(numerator / denominator);
  }

  // Si no, convertir todo a bigint y usar la función original
  return getAmountOut(BigInt(amountIn), BigInt(reserveIn), BigInt(reserveOut), feePercentage);
}

/**
 * Alias: Calcula impacto de precio
 * Sobrecargado para aceptar números o bigint
 * @see getPriceImpact
 */
export function calculatePriceImpact(
  amountIn: bigint | number,
  reserveIn: bigint | number,
  amountOut: bigint | number,
  reserveOut: bigint | number,
): number {
  // Convertir todo a números
  const numAmountIn = typeof amountIn === "number" ? amountIn : Number(amountIn);
  const numReserveIn = typeof reserveIn === "number" ? reserveIn : Number(reserveIn);
  const numAmountOut = typeof amountOut === "number" ? amountOut : Number(amountOut);
  const numReserveOut = typeof reserveOut === "number" ? reserveOut : Number(reserveOut);

  if (numAmountOut === 0) return 0;

  const executionPrice = numAmountIn / numAmountOut;
  const spotPrice = numReserveOut / numReserveIn;

  if (spotPrice === 0) return 0;

  const priceImpact = ((executionPrice - spotPrice) / spotPrice) * 100;
  return Math.max(0, Math.min(priceImpact, 100)); // Clamp entre 0 y 100
}

/**
 * Alias: Calcula valor total del pool
 * @see getPoolValue
 */
export const calculatePoolValue = getPoolValue;

/**
 * Formatea un porcentaje para display (ej: 0.05 -> "5.00%")
 */
export function formatPercent(value: number, decimals: number = 2): string {
  return `${(value * 100).toFixed(decimals)}%`;
}
