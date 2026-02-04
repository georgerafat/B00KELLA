import { useState } from 'react';

export default function Logo({ className = "" }) {
    const [imageError, setImageError] = useState(false);

    return ( <
        div className = { `flex items-center ${className}` } > {!imageError ? ( <
                img src = "/501449441_122143749092592132_3554518744141692968_n.png"
                alt = "Bookella Logo"
                className = "h-12 w-auto mr-2 object-contain hover:scale-105 transition-transform duration-300"
                onError = {
                    () => setImageError(true) }
                />
            ) : ( <
                img src = "/logo-placeholder.svg"
                alt = "Bookella Logo"
                className = "h-12 w-12 mr-2 object-contain hover:scale-105 transition-transform duration-300" /
                >
            )
        } <
        span className = "font-bold text-xl text-primary" > Bookella < /span> <
        /div>
    );
}