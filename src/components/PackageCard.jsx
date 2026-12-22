"use client";

import { SavePackage } from "./Wishlist";
import Link from "next/link";
import { motion } from "motion/react";
import { Users, Tag } from "lucide-react";
import { currency, fallbackImage } from "@/lib/utils";

export default function PackageCard({ pkg, href }) {
  const link = href || `/packages/${pkg._id}`;

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.4 }}
      className="card-surface hover-lift group flex h-full flex-col overflow-hidden"
    >
      {/* Package Image */}
      <div className="relative aspect-[4/3] overflow-hidden bg-base-300">
        <Link
          href={link}
          className="block h-full w-full"
          tabIndex={-1}
          aria-hidden="true"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={pkg.image || fallbackImage}
            alt={pkg.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </Link>

        {/* Category Badge */}
        <span className="badge badge-accent pointer-events-none absolute left-3 top-3 z-10 max-w-[calc(100%-80px)] gap-1 border-0 font-semibold">
          <Tag size={12} className="shrink-0" />
          <span className="truncate">{pkg.category}</span>
        </span>

        {/* Wishlist Heart Button */}
        <div className="absolute right-3 top-3 z-20">
          <SavePackage pkg={pkg} />
        </div>
      </div>

      {/* Package Information */}
      <div className="flex flex-1 flex-col p-5">
        <h3 className="line-clamp-1 text-xl font-semibold text-secondary">
          {pkg.name}
        </h3>

        <p className="mt-1.5 line-clamp-2 min-h-10 text-sm text-base-content/70">
          {pkg.shortDescription}
        </p>

        {/* Price and Guests */}
        <div className="mt-auto">
          <div className="mt-4 flex items-end justify-between border-t border-base-300 pt-4">
            <div>
              <p className="font-display text-2xl font-semibold text-primary">
                {currency(pkg.pricePerPerson)}

                <span className="ml-1 font-sans text-xs font-medium text-base-content/60">
                  / person
                </span>
              </p>

              <p className="mt-0.5 flex items-center gap-1 text-xs text-base-content/70">
                <Users size={13} />
                Min. {pkg.minGuests} guests
              </p>
            </div>
          </div>

          {/* View Details */}
          <Link
            href={link}
            className="btn btn-secondary mt-4 w-full"
          >
            View Details
          </Link>
        </div>
      </div>
    </motion.article>
  );
}