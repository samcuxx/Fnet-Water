"use client";

import React, { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import AppLayout from "@/components/layout/AppLayout";
import Badge from "@/components/ui/badge/Badge";
import { SkeletonCard } from "@/components/ui/skeleton";
import { staggerContainer, fadeInUp, cardHoverMotion } from "@/lib/animations";
import type { StoredProduct } from "@/lib/product-store";

export default function AdminProductsPage() {
  const [products, setProducts] = useState<StoredProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadProducts = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/products");
      if (res.ok) {
        const d = await res.json();
        setProducts(d.products || []);
      }
    } catch (err) {
      console.error("Failed to load products:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  return (
    <AppLayout role="ADMIN">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-gray-100 dark:border-gray-800/80">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
                Water Products Catalog
              </h1>
              <Badge color="primary" size="sm">
                Pricing &amp; SKUs
              </Badge>
            </div>
            <p className="mt-1 text-xs sm:text-sm text-gray-500 dark:text-gray-400">
              Active pure water products, bottle deposit rates, and packaging specifications in GH₵.
            </p>
          </div>
        </div>

        {/* Products Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            <SkeletonCard lines={3} />
            <SkeletonCard lines={3} />
            <SkeletonCard lines={3} />
            <SkeletonCard lines={3} />
          </div>
        ) : (
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6"
          >
            {products.map((p, idx) => {
              const palette = [
                { c1: "#4299e1", c2: "#2b6cb0" },
                { c1: "#48bb78", c2: "#2f855a" },
                { c1: "#9f7aea", c2: "#6b46c1" },
                { c1: "#ed8936", c2: "#c05621" },
              ][idx % 4];
              return (
              <motion.div
                key={p.id}
                variants={fadeInUp}
                {...cardHoverMotion}
                className="p-6 rounded-xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm hover:shadow-md flex flex-col justify-between space-y-4 transition-shadow cursor-pointer"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Badge color="info" size="sm">
                      {p.type.replace("_", " ")}
                    </Badge>
                    <span
                      className="stat-icon-3d"
                      style={{ "--c1": palette.c1, "--c2": palette.c2, width: "2.25rem", height: "2.25rem", borderRadius: "0.7rem" } as React.CSSProperties}
                    >
                      <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
                      </svg>
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-gray-900 dark:text-white">
                    {p.name}
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2">
                    {p.description}
                  </p>
                </div>

                <div className="space-y-2 pt-3 border-t border-gray-100 dark:border-gray-800 text-xs">
                  <div className="flex justify-between items-baseline">
                    <span className="text-gray-500">Unit Price:</span>
                    <span className="text-lg font-bold text-[#0055a4] dark:text-sky-400">
                      GH₵ {p.price.toFixed(2)}
                    </span>
                  </div>
                  {p.depositFee > 0 && (
                    <div className="flex justify-between">
                      <span className="text-gray-500">Bottle Deposit:</span>
                      <span className="font-semibold text-gray-800 dark:text-gray-200">
                        GH₵ {p.depositFee.toFixed(2)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-gray-500">Inventory Status:</span>
                    <span className="text-emerald-600 font-semibold">In Stock</span>
                  </div>
                </div>
              </motion.div>
              );
            })}
          </motion.div>
        )}
      </div>
    </AppLayout>
  );
}
