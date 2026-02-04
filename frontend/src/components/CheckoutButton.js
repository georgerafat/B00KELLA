export default function CheckoutButton({ onClick, children = 'Proceed to Checkout', disabled = false }) {
    return ( <
        button onClick = { onClick }
        disabled = { disabled }
        className = "w-full bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition-colors" >
        { children } <
        /button>
    );
}