export const COLORS = {
    primary: "#F3EEFF",
    secondary: "#C7B8FF",
    muted: "#8F83C7",
    background: "#0B0A1E",
    surface: "#17132F",
    surface2: "#1D1645",
    accent: "#7C3AED",
    button: "#4F46E5",
    border: "#312F6F",
    error: "#FB7185",
};

export const CATEGORIES = [
    { id: 1, name: "men",         icon: "man-outline" },
    { id: 2, name: "women",       icon: "woman-outline" },
    { id: 3, name: "kids",        icon: "happy-outline" },
    { id: 4, name: "shoes",       icon: "footsteps-outline" },
    { id: 5, name: "clothing",    icon: "shirt-outline" },
    { id: 6, name: "electronics", icon: "phone-portrait-outline" },
    { id: 7, name: "accessories", icon: "watch-outline" },
];

export const PROFILE_MENU = [
    { id: 1, title: "My Orders",           icon: "receipt-outline",  route: "/orders" },
    { id: 2, title: "Shipping Addresses",  icon: "location-outline", route: "/addresses" },
    { id: 4, title: "My Reviews",          icon: "star-outline",     route: "/" },
    { id: 5, title: "Settings",            icon: "settings-outline", route: "/" },
];

export const getStatusColor = (status: string) => {
    switch (status) {
        case "placed":      return "bg-yellow-50 text-yellow-900";
        case "processing":  return "bg-indigo-50 text-indigo-900";
        case "shipped":     return "bg-purple-50 text-purple-900";
        case "delivered":   return "bg-green-50 text-green-900";
        case "cancelled":   return "bg-red-50 text-red-900";
        default:            return "bg-gray-50 text-gray-900";
    }
};