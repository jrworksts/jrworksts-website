/*
 * 404 Not Found JRWorksTS "Dark Intelligence" Design
 */

import { Link } from "wouter";
import Navigation from "@/components/Navigation";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
 return (
 <div className="min-h-screen bg-[#111111] text-white flex flex-col">
 <Navigation />
 <div className="flex-1 flex items-center justify-center">
 <div className="container text-center py-20">
 <div
 className="text-[#E8AE2D] font-black text-8xl lg:text-[12rem] leading-none mb-4 opacity-20"
 style={{ fontFamily: "'Montserrat', sans-serif" }}
 >
 404
 </div>
 <h1
 style={{ fontFamily: "'Montserrat', sans-serif" }}
 className="text-3xl lg:text-4xl font-black text-white mb-4 -mt-8 relative z-10"
 >
 Page Not Found
 </h1>
 <p className="text-white/50 text-lg mb-10 max-w-md mx-auto" style={{ fontFamily: "'Inter', sans-serif" }}>
 The page you're looking for doesn't exist. Let's get you back on track.
 </p>
 <Link href="/">
 <button className="btn-gold">
 <ArrowLeft size={15} />
 Back to Home
 </button>
 </Link>
 </div>
 </div>
 </div>
 );
}
