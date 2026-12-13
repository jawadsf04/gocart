import gs_logo from "./gs_logo.jpg"
import upload_area from "./upload_area.svg"
import hero_model_img from "./hero_model_img.png"
import hero_product_img1 from "./hero_product_img1.png"
import hero_product_img2 from "./hero_product_img2.png"
import { ClockFadingIcon, HeadsetIcon, SendIcon } from "lucide-react";

export const assets = { upload_area, hero_model_img, hero_product_img1, hero_product_img2, gs_logo }

export const categories = ["Headphones", "Earbuds", "Speakers", "Watches", "Gaming", "Home Theater", "Cameras", "Smart Home", "Accessories", "Decoration", "Others"];

export const ourSpecsData = [
    { title: "Free Shipping", description: "Free delivery on every order over $50, and on all orders for Plus members.", icon: SendIcon, accent: '#05DF72' },
    { title: "7 Days easy Return", description: "Change your mind? No worries. Return any item within 7 days.", icon: ClockFadingIcon, accent: '#FF8904' },
    { title: "Customer Support", description: "We're here for you. Send us a message and our team will help.", icon: HeadsetIcon, accent: '#A684FF' }
]
