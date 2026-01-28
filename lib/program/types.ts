export type Amm = {
  address: "92NnZLZ8TS5Ay1UwAnQmtbYWbAFcEWtZcn7MwVkLhhMZ";
  metadata: {
    name: "amm";
    version: "0.1.0";
    spec: "0.1.0";
    description: "Created with Anchor";
  };
  instructions: [
    {
      name: "createLiquidityPool";
      discriminator: [175, 75, 181, 165, 224, 254, 6, 131];
      accounts: [
        {
          name: "creator";
          writable: true;
          signer: true;
        },
        {
          name: "globalConfig";
          writable: true;
          pda: {
            seeds: [
              {
                kind: "const";
                value: [103, 108, 111, 98, 97, 108, 95, 99, 111, 110, 102, 105, 103];
              },
            ];
          };
        },
        {
          name: "liquidityPool";
          writable: true;
          pda: {
            seeds: [
              {
                kind: "const";
                value: [108, 105, 113, 117, 105, 100, 105, 116, 121, 95, 112, 111, 111, 108];
              },
              {
                kind: "account";
                path: "global_config.pool_count";
                account: "globalConfig";
              },
            ];
          };
        },
        {
          name: "mintA";
        },
        {
          name: "mintB";
        },
        {
          name: "lpMint";
          writable: true;
          pda: {
            seeds: [
              {
                kind: "const";
                value: [108, 112, 95, 109, 105, 110, 116];
              },
              {
                kind: "account";
                path: "global_config.pool_count";
                account: "globalConfig";
              },
            ];
          };
        },
        {
          name: "mintAVault";
          writable: true;
          pda: {
            seeds: [
              {
                kind: "account";
                path: "liquidityPool";
              },
              {
                kind: "account";
                path: "tokenProgram";
              },
              {
                kind: "account";
                path: "mintA";
              },
            ];
            program: {
              kind: "const";
              value: [
                140,
                151,
                37,
                143,
                78,
                36,
                137,
                241,
                187,
                61,
                16,
                41,
                20,
                142,
                13,
                131,
                11,
                90,
                19,
                153,
                218,
                255,
                16,
                132,
                4,
                142,
                123,
                216,
                219,
                233,
                248,
                89,
              ];
            };
          };
        },
        {
          name: "mintBVault";
          writable: true;
          pda: {
            seeds: [
              {
                kind: "account";
                path: "liquidityPool";
              },
              {
                kind: "account";
                path: "tokenProgram";
              },
              {
                kind: "account";
                path: "mintB";
              },
            ];
            program: {
              kind: "const";
              value: [
                140,
                151,
                37,
                143,
                78,
                36,
                137,
                241,
                187,
                61,
                16,
                41,
                20,
                142,
                13,
                131,
                11,
                90,
                19,
                153,
                218,
                255,
                16,
                132,
                4,
                142,
                123,
                216,
                219,
                233,
                248,
                89,
              ];
            };
          };
        },
        {
          name: "lpMintVault";
          writable: true;
          pda: {
            seeds: [
              {
                kind: "account";
                path: "liquidityPool";
              },
              {
                kind: "account";
                path: "tokenProgram";
              },
              {
                kind: "account";
                path: "lpMint";
              },
            ];
            program: {
              kind: "const";
              value: [
                140,
                151,
                37,
                143,
                78,
                36,
                137,
                241,
                187,
                61,
                16,
                41,
                20,
                142,
                13,
                131,
                11,
                90,
                19,
                153,
                218,
                255,
                16,
                132,
                4,
                142,
                123,
                216,
                219,
                233,
                248,
                89,
              ];
            };
          };
        },
        {
          name: "creatorAAta";
          writable: true;
          pda: {
            seeds: [
              {
                kind: "account";
                path: "creator";
              },
              {
                kind: "account";
                path: "tokenProgram";
              },
              {
                kind: "account";
                path: "mintA";
              },
            ];
            program: {
              kind: "const";
              value: [
                140,
                151,
                37,
                143,
                78,
                36,
                137,
                241,
                187,
                61,
                16,
                41,
                20,
                142,
                13,
                131,
                11,
                90,
                19,
                153,
                218,
                255,
                16,
                132,
                4,
                142,
                123,
                216,
                219,
                233,
                248,
                89,
              ];
            };
          };
        },
        {
          name: "creatorBAta";
          writable: true;
          pda: {
            seeds: [
              {
                kind: "account";
                path: "creator";
              },
              {
                kind: "account";
                path: "tokenProgram";
              },
              {
                kind: "account";
                path: "mintB";
              },
            ];
            program: {
              kind: "const";
              value: [
                140,
                151,
                37,
                143,
                78,
                36,
                137,
                241,
                187,
                61,
                16,
                41,
                20,
                142,
                13,
                131,
                11,
                90,
                19,
                153,
                218,
                255,
                16,
                132,
                4,
                142,
                123,
                216,
                219,
                233,
                248,
                89,
              ];
            };
          };
        },
        {
          name: "creatorLpAta";
          writable: true;
          pda: {
            seeds: [
              {
                kind: "account";
                path: "creator";
              },
              {
                kind: "account";
                path: "tokenProgram";
              },
              {
                kind: "account";
                path: "lpMint";
              },
            ];
            program: {
              kind: "const";
              value: [
                140,
                151,
                37,
                143,
                78,
                36,
                137,
                241,
                187,
                61,
                16,
                41,
                20,
                142,
                13,
                131,
                11,
                90,
                19,
                153,
                218,
                255,
                16,
                132,
                4,
                142,
                123,
                216,
                219,
                233,
                248,
                89,
              ];
            };
          };
        },
        {
          name: "associatedTokenProgram";
          address: "ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL";
        },
        {
          name: "tokenProgram";
        },
        {
          name: "systemProgram";
          address: "11111111111111111111111111111111";
        },
      ];
      args: [
        {
          name: "amountA";
          type: "u64";
        },
        {
          name: "amountB";
          type: "u64";
        },
      ];
    },
    {
      name: "depositLiquidity";
      discriminator: [245, 99, 59, 25, 151, 71, 233, 249];
      accounts: [
        {
          name: "provider";
          writable: true;
          signer: true;
        },
        {
          name: "liquidityPool";
          writable: true;
          pda: {
            seeds: [
              {
                kind: "const";
                value: [108, 105, 113, 117, 105, 100, 105, 116, 121, 95, 112, 111, 111, 108];
              },
              {
                kind: "arg";
                path: "poolId";
              },
            ];
          };
        },
        {
          name: "mintA";
          relations: ["liquidityPool"];
        },
        {
          name: "mintB";
          relations: ["liquidityPool"];
        },
        {
          name: "lpMint";
          writable: true;
          relations: ["liquidityPool"];
        },
        {
          name: "mintAVault";
          writable: true;
          pda: {
            seeds: [
              {
                kind: "account";
                path: "liquidityPool";
              },
              {
                kind: "account";
                path: "tokenProgram";
              },
              {
                kind: "account";
                path: "mintA";
              },
            ];
            program: {
              kind: "const";
              value: [
                140,
                151,
                37,
                143,
                78,
                36,
                137,
                241,
                187,
                61,
                16,
                41,
                20,
                142,
                13,
                131,
                11,
                90,
                19,
                153,
                218,
                255,
                16,
                132,
                4,
                142,
                123,
                216,
                219,
                233,
                248,
                89,
              ];
            };
          };
        },
        {
          name: "mintBVault";
          writable: true;
          pda: {
            seeds: [
              {
                kind: "account";
                path: "liquidityPool";
              },
              {
                kind: "account";
                path: "tokenProgram";
              },
              {
                kind: "account";
                path: "mintB";
              },
            ];
            program: {
              kind: "const";
              value: [
                140,
                151,
                37,
                143,
                78,
                36,
                137,
                241,
                187,
                61,
                16,
                41,
                20,
                142,
                13,
                131,
                11,
                90,
                19,
                153,
                218,
                255,
                16,
                132,
                4,
                142,
                123,
                216,
                219,
                233,
                248,
                89,
              ];
            };
          };
        },
        {
          name: "providerAAta";
          writable: true;
          pda: {
            seeds: [
              {
                kind: "account";
                path: "provider";
              },
              {
                kind: "account";
                path: "tokenProgram";
              },
              {
                kind: "account";
                path: "mintA";
              },
            ];
            program: {
              kind: "const";
              value: [
                140,
                151,
                37,
                143,
                78,
                36,
                137,
                241,
                187,
                61,
                16,
                41,
                20,
                142,
                13,
                131,
                11,
                90,
                19,
                153,
                218,
                255,
                16,
                132,
                4,
                142,
                123,
                216,
                219,
                233,
                248,
                89,
              ];
            };
          };
        },
        {
          name: "providerBAta";
          writable: true;
          pda: {
            seeds: [
              {
                kind: "account";
                path: "provider";
              },
              {
                kind: "account";
                path: "tokenProgram";
              },
              {
                kind: "account";
                path: "mintB";
              },
            ];
            program: {
              kind: "const";
              value: [
                140,
                151,
                37,
                143,
                78,
                36,
                137,
                241,
                187,
                61,
                16,
                41,
                20,
                142,
                13,
                131,
                11,
                90,
                19,
                153,
                218,
                255,
                16,
                132,
                4,
                142,
                123,
                216,
                219,
                233,
                248,
                89,
              ];
            };
          };
        },
        {
          name: "providerLpAta";
          writable: true;
          pda: {
            seeds: [
              {
                kind: "account";
                path: "provider";
              },
              {
                kind: "account";
                path: "tokenProgram";
              },
              {
                kind: "account";
                path: "lpMint";
              },
            ];
            program: {
              kind: "const";
              value: [
                140,
                151,
                37,
                143,
                78,
                36,
                137,
                241,
                187,
                61,
                16,
                41,
                20,
                142,
                13,
                131,
                11,
                90,
                19,
                153,
                218,
                255,
                16,
                132,
                4,
                142,
                123,
                216,
                219,
                233,
                248,
                89,
              ];
            };
          };
        },
        {
          name: "associatedTokenProgram";
          address: "ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL";
        },
        {
          name: "tokenProgram";
        },
        {
          name: "systemProgram";
          address: "11111111111111111111111111111111";
        },
      ];
      args: [
        {
          name: "poolId";
          type: "u64";
        },
        {
          name: "amountA";
          type: "u64";
        },
        {
          name: "amountB";
          type: "u64";
        },
        {
          name: "minLpOut";
          type: "u64";
        },
      ];
    },
    {
      name: "initialize";
      discriminator: [175, 175, 109, 31, 13, 152, 155, 237];
      accounts: [
        {
          name: "authority";
          writable: true;
          signer: true;
        },
        {
          name: "globalConfig";
          writable: true;
          pda: {
            seeds: [
              {
                kind: "const";
                value: [103, 108, 111, 98, 97, 108, 95, 99, 111, 110, 102, 105, 103];
              },
            ];
          };
        },
        {
          name: "systemProgram";
          address: "11111111111111111111111111111111";
        },
      ];
      args: [
        {
          name: "protocolFeeBps";
          type: "u16";
        },
        {
          name: "feeBps";
          type: "u16";
        },
      ];
    },
    {
      name: "redeemLp";
      discriminator: [12, 99, 190, 72, 228, 108, 109, 164];
      accounts: [
        {
          name: "redeemer";
          writable: true;
          signer: true;
        },
        {
          name: "liquidityPool";
          writable: true;
          pda: {
            seeds: [
              {
                kind: "const";
                value: [108, 105, 113, 117, 105, 100, 105, 116, 121, 95, 112, 111, 111, 108];
              },
              {
                kind: "arg";
                path: "poolId";
              },
            ];
          };
        },
        {
          name: "mintA";
          relations: ["liquidityPool"];
        },
        {
          name: "mintB";
          relations: ["liquidityPool"];
        },
        {
          name: "lpMint";
          writable: true;
          relations: ["liquidityPool"];
        },
        {
          name: "mintAVault";
          writable: true;
          pda: {
            seeds: [
              {
                kind: "account";
                path: "liquidityPool";
              },
              {
                kind: "account";
                path: "tokenProgram";
              },
              {
                kind: "account";
                path: "mintA";
              },
            ];
            program: {
              kind: "const";
              value: [
                140,
                151,
                37,
                143,
                78,
                36,
                137,
                241,
                187,
                61,
                16,
                41,
                20,
                142,
                13,
                131,
                11,
                90,
                19,
                153,
                218,
                255,
                16,
                132,
                4,
                142,
                123,
                216,
                219,
                233,
                248,
                89,
              ];
            };
          };
        },
        {
          name: "mintBVault";
          writable: true;
          pda: {
            seeds: [
              {
                kind: "account";
                path: "liquidityPool";
              },
              {
                kind: "account";
                path: "tokenProgram";
              },
              {
                kind: "account";
                path: "mintB";
              },
            ];
            program: {
              kind: "const";
              value: [
                140,
                151,
                37,
                143,
                78,
                36,
                137,
                241,
                187,
                61,
                16,
                41,
                20,
                142,
                13,
                131,
                11,
                90,
                19,
                153,
                218,
                255,
                16,
                132,
                4,
                142,
                123,
                216,
                219,
                233,
                248,
                89,
              ];
            };
          };
        },
        {
          name: "redeemerAAta";
          writable: true;
          pda: {
            seeds: [
              {
                kind: "account";
                path: "redeemer";
              },
              {
                kind: "account";
                path: "tokenProgram";
              },
              {
                kind: "account";
                path: "mintA";
              },
            ];
            program: {
              kind: "const";
              value: [
                140,
                151,
                37,
                143,
                78,
                36,
                137,
                241,
                187,
                61,
                16,
                41,
                20,
                142,
                13,
                131,
                11,
                90,
                19,
                153,
                218,
                255,
                16,
                132,
                4,
                142,
                123,
                216,
                219,
                233,
                248,
                89,
              ];
            };
          };
        },
        {
          name: "redeemerBAta";
          writable: true;
          pda: {
            seeds: [
              {
                kind: "account";
                path: "redeemer";
              },
              {
                kind: "account";
                path: "tokenProgram";
              },
              {
                kind: "account";
                path: "mintB";
              },
            ];
            program: {
              kind: "const";
              value: [
                140,
                151,
                37,
                143,
                78,
                36,
                137,
                241,
                187,
                61,
                16,
                41,
                20,
                142,
                13,
                131,
                11,
                90,
                19,
                153,
                218,
                255,
                16,
                132,
                4,
                142,
                123,
                216,
                219,
                233,
                248,
                89,
              ];
            };
          };
        },
        {
          name: "redeemerLpAta";
          writable: true;
          pda: {
            seeds: [
              {
                kind: "account";
                path: "redeemer";
              },
              {
                kind: "account";
                path: "tokenProgram";
              },
              {
                kind: "account";
                path: "lpMint";
              },
            ];
            program: {
              kind: "const";
              value: [
                140,
                151,
                37,
                143,
                78,
                36,
                137,
                241,
                187,
                61,
                16,
                41,
                20,
                142,
                13,
                131,
                11,
                90,
                19,
                153,
                218,
                255,
                16,
                132,
                4,
                142,
                123,
                216,
                219,
                233,
                248,
                89,
              ];
            };
          };
        },
        {
          name: "tokenProgram";
        },
      ];
      args: [
        {
          name: "poolId";
          type: "u64";
        },
        {
          name: "lpAmount";
          type: "u64";
        },
      ];
    },
    {
      name: "swap";
      discriminator: [248, 198, 158, 145, 225, 117, 135, 200];
      accounts: [
        {
          name: "signer";
          writable: true;
          signer: true;
        },
        {
          name: "liquidityPool";
          writable: true;
          pda: {
            seeds: [
              {
                kind: "const";
                value: [108, 105, 113, 117, 105, 100, 105, 116, 121, 95, 112, 111, 111, 108];
              },
              {
                kind: "arg";
                path: "poolId";
              },
            ];
          };
        },
        {
          name: "inputMint";
        },
        {
          name: "outputMint";
        },
        {
          name: "inputMintVault";
          writable: true;
          pda: {
            seeds: [
              {
                kind: "account";
                path: "liquidityPool";
              },
              {
                kind: "account";
                path: "tokenProgram";
              },
              {
                kind: "account";
                path: "inputMint";
              },
            ];
            program: {
              kind: "const";
              value: [
                140,
                151,
                37,
                143,
                78,
                36,
                137,
                241,
                187,
                61,
                16,
                41,
                20,
                142,
                13,
                131,
                11,
                90,
                19,
                153,
                218,
                255,
                16,
                132,
                4,
                142,
                123,
                216,
                219,
                233,
                248,
                89,
              ];
            };
          };
        },
        {
          name: "outputMintVault";
          writable: true;
          pda: {
            seeds: [
              {
                kind: "account";
                path: "liquidityPool";
              },
              {
                kind: "account";
                path: "tokenProgram";
              },
              {
                kind: "account";
                path: "outputMint";
              },
            ];
            program: {
              kind: "const";
              value: [
                140,
                151,
                37,
                143,
                78,
                36,
                137,
                241,
                187,
                61,
                16,
                41,
                20,
                142,
                13,
                131,
                11,
                90,
                19,
                153,
                218,
                255,
                16,
                132,
                4,
                142,
                123,
                216,
                219,
                233,
                248,
                89,
              ];
            };
          };
        },
        {
          name: "signerInputAta";
          writable: true;
          pda: {
            seeds: [
              {
                kind: "account";
                path: "signer";
              },
              {
                kind: "account";
                path: "tokenProgram";
              },
              {
                kind: "account";
                path: "inputMint";
              },
            ];
            program: {
              kind: "const";
              value: [
                140,
                151,
                37,
                143,
                78,
                36,
                137,
                241,
                187,
                61,
                16,
                41,
                20,
                142,
                13,
                131,
                11,
                90,
                19,
                153,
                218,
                255,
                16,
                132,
                4,
                142,
                123,
                216,
                219,
                233,
                248,
                89,
              ];
            };
          };
        },
        {
          name: "signerOutputAta";
          writable: true;
          pda: {
            seeds: [
              {
                kind: "account";
                path: "signer";
              },
              {
                kind: "account";
                path: "tokenProgram";
              },
              {
                kind: "account";
                path: "outputMint";
              },
            ];
            program: {
              kind: "const";
              value: [
                140,
                151,
                37,
                143,
                78,
                36,
                137,
                241,
                187,
                61,
                16,
                41,
                20,
                142,
                13,
                131,
                11,
                90,
                19,
                153,
                218,
                255,
                16,
                132,
                4,
                142,
                123,
                216,
                219,
                233,
                248,
                89,
              ];
            };
          };
        },
        {
          name: "associatedTokenProgram";
          address: "ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL";
        },
        {
          name: "tokenProgram";
        },
        {
          name: "systemProgram";
          address: "11111111111111111111111111111111";
        },
      ];
      args: [
        {
          name: "poolId";
          type: "u64";
        },
        {
          name: "params";
          type: {
            defined: {
              name: "swapParams";
            };
          };
        },
        {
          name: "slippageLimit";
          type: "u64";
        },
      ];
    },
    {
      name: "withdrawProtocolFees";
      discriminator: [11, 68, 165, 98, 18, 208, 134, 73];
      accounts: [
        {
          name: "authority";
          writable: true;
          signer: true;
          relations: ["globalConfig"];
        },
        {
          name: "globalConfig";
          pda: {
            seeds: [
              {
                kind: "const";
                value: [103, 108, 111, 98, 97, 108, 95, 99, 111, 110, 102, 105, 103];
              },
            ];
          };
        },
        {
          name: "liquidityPool";
          writable: true;
          pda: {
            seeds: [
              {
                kind: "const";
                value: [108, 105, 113, 117, 105, 100, 105, 116, 121, 95, 112, 111, 111, 108];
              },
              {
                kind: "arg";
                path: "poolId";
              },
            ];
          };
        },
        {
          name: "mintA";
          relations: ["liquidityPool"];
        },
        {
          name: "mintB";
          relations: ["liquidityPool"];
        },
        {
          name: "mintAVault";
          writable: true;
          pda: {
            seeds: [
              {
                kind: "account";
                path: "liquidityPool";
              },
              {
                kind: "account";
                path: "tokenProgram";
              },
              {
                kind: "account";
                path: "mintA";
              },
            ];
            program: {
              kind: "const";
              value: [
                140,
                151,
                37,
                143,
                78,
                36,
                137,
                241,
                187,
                61,
                16,
                41,
                20,
                142,
                13,
                131,
                11,
                90,
                19,
                153,
                218,
                255,
                16,
                132,
                4,
                142,
                123,
                216,
                219,
                233,
                248,
                89,
              ];
            };
          };
        },
        {
          name: "mintBVault";
          writable: true;
          pda: {
            seeds: [
              {
                kind: "account";
                path: "liquidityPool";
              },
              {
                kind: "account";
                path: "tokenProgram";
              },
              {
                kind: "account";
                path: "mintB";
              },
            ];
            program: {
              kind: "const";
              value: [
                140,
                151,
                37,
                143,
                78,
                36,
                137,
                241,
                187,
                61,
                16,
                41,
                20,
                142,
                13,
                131,
                11,
                90,
                19,
                153,
                218,
                255,
                16,
                132,
                4,
                142,
                123,
                216,
                219,
                233,
                248,
                89,
              ];
            };
          };
        },
        {
          name: "authorityAAta";
          writable: true;
          pda: {
            seeds: [
              {
                kind: "account";
                path: "authority";
              },
              {
                kind: "account";
                path: "tokenProgram";
              },
              {
                kind: "account";
                path: "mintA";
              },
            ];
            program: {
              kind: "const";
              value: [
                140,
                151,
                37,
                143,
                78,
                36,
                137,
                241,
                187,
                61,
                16,
                41,
                20,
                142,
                13,
                131,
                11,
                90,
                19,
                153,
                218,
                255,
                16,
                132,
                4,
                142,
                123,
                216,
                219,
                233,
                248,
                89,
              ];
            };
          };
        },
        {
          name: "authorityBAta";
          writable: true;
          pda: {
            seeds: [
              {
                kind: "account";
                path: "authority";
              },
              {
                kind: "account";
                path: "tokenProgram";
              },
              {
                kind: "account";
                path: "mintB";
              },
            ];
            program: {
              kind: "const";
              value: [
                140,
                151,
                37,
                143,
                78,
                36,
                137,
                241,
                187,
                61,
                16,
                41,
                20,
                142,
                13,
                131,
                11,
                90,
                19,
                153,
                218,
                255,
                16,
                132,
                4,
                142,
                123,
                216,
                219,
                233,
                248,
                89,
              ];
            };
          };
        },
        {
          name: "associatedTokenProgram";
          address: "ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL";
        },
        {
          name: "tokenProgram";
        },
        {
          name: "systemProgram";
          address: "11111111111111111111111111111111";
        },
      ];
      args: [
        {
          name: "poolId";
          type: "u64";
        },
      ];
    },
  ];
  accounts: [
    {
      name: "globalConfig";
      discriminator: [149, 8, 156, 202, 160, 252, 176, 217];
    },
    {
      name: "liquidityPool";
      discriminator: [66, 38, 17, 64, 188, 80, 68, 129];
    },
  ];
  errors: [
    {
      code: 6000;
      name: "identicalMints";
      msg: "The two mint addresses must be different";
    },
    {
      code: 6001;
      name: "invalidMint";
      msg: "The provided mint is invalid";
    },
    {
      code: 6002;
      name: "mathOverflow";
      msg: "Math operation overflowed";
    },
    {
      code: 6003;
      name: "mathUnderflow";
      msg: "Math operation underflowed";
    },
    {
      code: 6004;
      name: "insufficientLiquidityMinted";
      msg: "Insufficient liquidity minted";
    },
    {
      code: 6005;
      name: "insufficientInputAmount";
      msg: "Insufficient input amount";
    },
    {
      code: 6006;
      name: "insufficientOutputAmount";
      msg: "Insufficient output amount";
    },
    {
      code: 6007;
      name: "excessiveInputAmount";
      msg: "Excessive input amount";
    },
    {
      code: 6008;
      name: "excessiveOutputAmount";
      msg: "Excessive output amount";
    },
    {
      code: 6009;
      name: "insufficientReserve";
      msg: "Insufficient reserve in the liquidity pool";
    },
    {
      code: 6010;
      name: "decimalsTooLarge";
      msg: "Token decimals exceed maximum allowed (12)";
    },
    {
      code: 6011;
      name: "feeExceedsMaximum";
      msg: "Fee exceeds maximum allowed";
    },
    {
      code: 6012;
      name: "slippageExceeded";
      msg: "Slippage tolerance exceeded";
    },
  ];
  types: [
    {
      name: "globalConfig";
      type: {
        kind: "struct";
        fields: [
          {
            name: "authority";
            type: "pubkey";
          },
          {
            name: "bump";
            type: "u8";
          },
          {
            name: "protocolFeeBps";
            type: "u16";
          },
          {
            name: "feeBps";
            type: "u16";
          },
          {
            name: "poolCount";
            type: "u64";
          },
        ];
      };
    },
    {
      name: "liquidityPool";
      type: {
        kind: "struct";
        fields: [
          {
            name: "creator";
            type: "pubkey";
          },
          {
            name: "bump";
            type: "u8";
          },
          {
            name: "mintA";
            type: "pubkey";
          },
          {
            name: "mintB";
            type: "pubkey";
          },
          {
            name: "lpMint";
            type: "pubkey";
          },
          {
            name: "protocolFeeBps";
            type: "u16";
          },
          {
            name: "feeBps";
            type: "u16";
          },
          {
            name: "lpSupply";
            type: "u64";
          },
          {
            name: "amountMintA";
            type: "u64";
          },
          {
            name: "amountMintB";
            type: "u64";
          },
          {
            name: "accumulatedProtocolFeeA";
            type: "u64";
          },
          {
            name: "accumulatedProtocolFeeB";
            type: "u64";
          },
        ];
      };
    },
    {
      name: "swapParams";
      type: {
        kind: "enum";
        variants: [
          {
            name: "exactIn";
            fields: [
              {
                name: "inputAmount";
                type: "u64";
              },
            ];
          },
          {
            name: "exactOut";
            fields: [
              {
                name: "outputAmount";
                type: "u64";
              },
            ];
          },
        ];
      };
    },
  ];
  constants: [
    {
      name: "globalConfigSeed";
      type: "bytes";
      value: "[103, 108, 111, 98, 97, 108, 95, 99, 111, 110, 102, 105, 103]";
    },
    {
      name: "liquidityPoolSeed";
      type: "bytes";
      value: "[108, 105, 113, 117, 105, 100, 105, 116, 121, 95, 112, 111, 111, 108]";
    },
    {
      name: "lpMintSeed";
      type: "bytes";
      value: "[108, 112, 95, 109, 105, 110, 116]";
    },
    {
      name: "minimumLiquidity";
      type: "u64";
      value: "1000";
    },
  ];
};
