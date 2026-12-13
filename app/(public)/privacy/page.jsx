export const metadata = { title: 'Privacy | GoCart' }

const sections = [
    ['What we store', 'Your name, email, encrypted password, saved addresses, cart, orders and reviews. If you pay by card, Stripe handles the payment and we never see your card number.'],
    ['Who can see it', 'A store sees the name, email, address and phone number on the orders you place with it. Your name and picture appear next to your reviews.'],
    ['Cookies', 'We use one cookie to keep you logged in. Before you log in, your cart is saved only in your browser. We do not use advertising or tracking cookies.'],
    ['Your choices', 'You can change your name and password and remove addresses on your profile page. To delete your account, send us a message from the contact page.'],
]

export default function Privacy() {
    return (
        <div className="mx-6">
            <div className="max-w-2xl mx-auto my-20 text-slate-500 leading-7">
                <h1 className="text-3xl">Privacy <span className="text-slate-800 font-medium">Policy</span></h1>
                {sections.map(([title, text]) => (
                    <section key={title} className="mt-8">
                        <h2 className="text-lg font-medium text-slate-700">{title}</h2>
                        <p>{text}</p>
                    </section>
                ))}
            </div>
        </div>
    )
}
