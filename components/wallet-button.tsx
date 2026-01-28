"use client";

import { useEffect } from "react";
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";
import { useWallet } from "@solana/wallet-adapter-react";
import { useCreateUser } from "@/hooks/use-database";
import { useToast } from "@/hooks/use-toast";
import { getUserPreferences, saveUserPreferences } from "@/lib/utils";
import { mutate } from "swr";

export function WalletButton() {
  const { publicKey, connected } = useWallet();
  const createUser = useCreateUser();
  const { toast } = useToast();

  useEffect(() => {
    const handleWalletConnection = async () => {
      if (publicKey && connected) {
        const walletAddress = publicKey.toString();

        try {
          // Load user preferences
          const preferences = getUserPreferences(walletAddress);

          // Create or get user in database
          const user = await createUser(walletAddress);

          // Show welcome message for new users
          if (user) {
            toast({
              title: "Welcome!",
              description: `Connected as ${walletAddress.slice(0, 4)}...${walletAddress.slice(-4)}`,
            });
          }
        } catch (error) {
          console.error("Error creating user:", error);
          toast({
            title: "Warning",
            description: "Connected to wallet but failed to sync user data",
            variant: "destructive",
          });
        }
      } else if (!connected && publicKey === null) {
        // Wallet disconnected - clear cache
        mutate(() => true, undefined, { revalidate: false });
      }
    };

    handleWalletConnection();
  }, [publicKey, connected, createUser, toast]);

  return <WalletMultiButton className="btn-solana" />;
}
