'use client';

/**
 * Ejemplos de cómo integrar la base de datos en tus componentes
 * Estos son patrones recomendados para usar los hooks de database
 */

// ==================== EJEMPLO 1: Mostrar lista de pools ====================
// En components/pool-list.tsx o tu componente que lista pools

import { usePools } from '@/hooks/use-database';
import Link from 'next/link';

export function PoolListExample() {
  const { pools, isLoading, error } = usePools();

  if (isLoading) return <div>Cargando pools...</div>;
  if (error) return <div>Error al cargar pools</div>;

  return (
    <div className="grid gap-4">
      {pools.map((pool) => (
        <Link key={pool.id} href={`/pool/${pool.id}`}>
          <div className="border rounded-lg p-4 hover:bg-gray-50">
            <h3>{pool.tokenAMint} / {pool.tokenBMint}</h3>
            <p>Índice: {pool.poolIndex}</p>
            <p>LP Tokens: {pool.lpTokenSupply.toString()}</p>
          </div>
        </Link>
      ))}
    </div>
  );
}

// ==================== EJEMPLO 2: Detalles del pool ====================
// En components/pool-detail.tsx

import { usePoolDetail, usePoolStats } from '@/hooks/use-database';

export function PoolDetailExample({ poolId }: { poolId: string }) {
  const { pool, isLoading } = usePoolDetail(poolId);
  const { stats } = usePoolStats(poolId);

  if (isLoading) return <div>Cargando...</div>;
  if (!pool) return <div>Pool no encontrado</div>;

  return (
    <div>
      <h1>{pool.tokenAMint} / {pool.tokenBMint}</h1>
      
      <div className="grid grid-cols-2 gap-4">
        <div>
          <p>Token A Reserve</p>
          <p className="font-bold">{pool.tokenAReserve.toString()}</p>
        </div>
        <div>
          <p>Token B Reserve</p>
          <p className="font-bold">{pool.tokenBReserve.toString()}</p>
        </div>
      </div>

      {stats && (
        <div>
          <p>Volumen Total: {stats.totalVolume.toString()}</p>
          <p>Total Trades: {stats.totalTradeCount}</p>
          <p>LPs: {stats.totalLiquidityProviders}</p>
        </div>
      )}
    </div>
  );
}

// ==================== EJEMPLO 3: Perfil del usuario ====================
// En app/profile/page.tsx

import { useUserData, useUserStats, useUserPositions } from '@/hooks/use-database';

export function ProfileExample() {
  const { user } = useUserData();
  const { stats } = useUserStats();
  const { positions } = useUserPositions();

  if (!user) return <div>Por favor conecta tu wallet</div>;

  return (
    <div>
      <h1>Perfil de {user.walletAddress}</h1>

      {stats && (
        <div>
          <h2>Estadísticas</h2>
          <p>Total de Trades: {stats.totalTradesCount}</p>
          <p>Volumen Total: {(Number(stats.totalVolume) / 1e9).toFixed(2)} SOL</p>
          <p>Fees Pagados: {(Number(stats.totalFeesPaid) / 1e9).toFixed(2)} SOL</p>
          <p>Posiciones Activas: {stats.positionsCount}</p>
        </div>
      )}

      <h2>Mis Posiciones LP</h2>
      <div>
        {positions.map((position) => (
          <div key={position.id} className="border p-4 rounded">
            <p>Pool: {position.pool.tokenAMint} / {position.pool.tokenBMint}</p>
            <p>LP Tokens: {position.lpTokenAmount.toString()}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ==================== EJEMPLO 4: Crear un trade ====================
// En app/create-pool/page.tsx o donde ejecutes swaps

import { useWallet } from '@solana/wallet-adapter-react';
import { useCreateTrade } from '@/hooks/use-database';
import { useState } from 'react';
import { useUserData } from '@/hooks/use-database'; // Renamed to avoid redeclaration

export function CreateTradeExample() {
  const { publicKey } = useWallet();
  const { user } = useUserData();
  const createTrade = useCreateTrade();
  const [isLoading, setIsLoading] = useState(false);

  const handleSwap = async (poolId: string) => {
    if (!user) {
      alert('Por favor conecta tu wallet primero');
      return;
    }

    try {
      setIsLoading(true);

      // Aquí iría la lógica de tu programa Anchor
      // const tx = await program.methods.swap(...).rpc();

      // Después de ejecutar la transacción con éxito:
      await createTrade({
        userId: user.id,
        poolId: poolId,
        tokenInMint: 'MINT_A',
        tokenOutMint: 'MINT_B',
        tokenInAmount: '1000000000', // 1 token en lamports
        tokenOutAmount: '2000000000', // 2 tokens en lamports
        transactionHash: 'tx_hash_aqui',
        fee: '50000',
        priceImpact: 0.5,
        slippage: 0.1,
      });

      alert('Trade guardado en la base de datos');
    } catch (error) {
      console.error('Error:', error);
      alert('Error al guardar el trade');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <button onClick={() => handleSwap('pool_id')} disabled={isLoading}>
      {isLoading ? 'Procesando...' : 'Hacer Swap'}
    </button>
  );
}

// ==================== EJEMPLO 5: Crear posición LP ====================
// Cuando el usuario agrega liquidez

import { useUserData, useCreatePosition } from '@/hooks/use-database';

export function AddLiquidityExample() {
  const { user } = useUserData();
  const createPosition = useCreatePosition();

  const handleAddLiquidity = async (poolId: string, lpAmount: string) => {
    if (!user) return;

    try {
      // Aquí irá la lógica de Anchor para agregar liquidez
      // const tx = await program.methods.depositLiquidity(...).rpc();

      // Después de ejecutar la transacción:
      await createPosition({
        userId: user.id,
        poolId: poolId,
        lpTokenAmount: lpAmount, // En lamports
      });

      console.log('Posición LP guardada');
    } catch (error) {
      console.error('Error:', error);
    }
  };

  return (
    <button onClick={() => handleAddLiquidity('pool_id', '1000000000')}>
      Agregar Liquidez
    </button>
  );
}

// ==================== EJEMPLO 6: Historial de trades ====================
// Mostrar todos los trades del usuario

import { useUserTrades } from '@/hooks/use-database';

export function TradeHistoryExample() {
  const { trades, isLoading } = useUserTrades(50);

  if (isLoading) return <div>Cargando historial...</div>;

  return (
    <table className="w-full">
      <thead>
        <tr>
          <th>Token In</th>
          <th>Token Out</th>
          <th>Cantidad In</th>
          <th>Cantidad Out</th>
          <th>Fee</th>
          <th>Fecha</th>
        </tr>
      </thead>
      <tbody>
        {trades.map((trade) => (
          <tr key={trade.id}>
            <td>{trade.tokenInMint}</td>
            <td>{trade.tokenOutMint}</td>
            <td>{(Number(trade.tokenInAmount) / 1e9).toFixed(2)}</td>
            <td>{(Number(trade.tokenOutAmount) / 1e9).toFixed(2)}</td>
            <td>{(Number(trade.fee) / 1e9).toFixed(2)}</td>
            <td>{new Date(trade.createdAt).toLocaleDateString()}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

// ==================== EJEMPLO 7: Inicializar usuario ====================
// En tu layout o después de conectar wallet

import { useWallet } from '@solana/wallet-adapter-react';
import { useEffect } from 'react';
import { useUserData } from '@/hooks/use-database'; // Renamed to avoid redeclaration

export function InitializeUserExample() {
  const { publicKey } = useWallet();
  const { user } = useUserData();

  useEffect(() => {
    if (publicKey && !user) {
      // Crear o obtener usuario cuando se conecta el wallet
      fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ walletAddress: publicKey.toString() }),
      });
    }
  }, [publicKey, user]);

  return null;
}

// ==================== PATRÓN RECOMENDADO ====================
// Usar estos hooks en tus componentes React

/*
import { usePools, useUserData, usePoolDetail } from '@/hooks/use-database';

export function MyComponent() {
  // Lectura de datos (con caché automático)
  const { pools } = usePools();
  const { user } = useUserData();
  const { pool } = usePoolDetail('pool_id');

  // Los datos se recargan automáticamente cuando es necesario
  // El caché se invalida cuando cambios ocurren

  return (
    <div>
      {pools.map(p => <div key={p.id}>{p.tokenAMint}</div>)}
    </div>
  );
}
*/
