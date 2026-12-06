"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Clipboard, RefreshCw } from "feather-icons-react";
import { useEffect, useState } from "react";

async function generateSecret(): Promise<string> {
  const bytes = crypto.getRandomValues(new Uint32Array(8));
  const digest = await crypto.subtle.digest("SHA-256", bytes.buffer);

  return Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}

export default function Page() {
  const [hash, setHash] = useState<string>();

  async function computeSHA256Hash() {
    setHash(undefined);
    setHash(await generateSecret());
  }

  useEffect(() => {
    let active = true;

    void generateSecret().then((secret) => {
      if (active) setHash(secret);
    });

    return () => {
      active = false;
    };
  }, []);

  const [clipColor, setClipColor] = useState("");
  const copyhash = () => {
    if (hash) {
      return navigator.clipboard
        .writeText(hash)
        .then(() => {
          setClipColor("green");
          setTimeout(() => {
            setClipColor("");
          }, 1000);
        })
        .catch((_) => {
          setClipColor("red");
          setTimeout(() => {
            setClipColor("");
          }, 1000);
        });
    }
  };

  return (
    <>
      <div className="m-5 text-center">
        <br />
        <span className="text-xl">Your secret is</span>
        <br />
        {!hash ? (
          <>
            Loading...
            <br />
          </>
        ) : (
          <div className="flex flex-wrap items-center justify-center max-sm:flex-col sm:flex-row">
            <Card className="m-1 inline-block max-w-lg p-1 font-mono text-2xl text-balance break-all">
              <output htmlFor="refresh">{hash}</output>
            </Card>
            <div className="flex justify-center sm:flex-col">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button onClick={copyhash} className="m-1 inline-block">
                    <Clipboard
                      className="inline-block cursor-pointer"
                      color={clipColor}
                      size={20}
                    />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Copy to clipboard</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    onClick={computeSHA256Hash}
                    className="m-1 inline-block"
                    id="refresh"
                  >
                    <RefreshCw
                      className="inline-block cursor-pointer"
                      size={20}
                    />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Generate new secret</TooltipContent>
              </Tooltip>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
