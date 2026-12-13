"use client";

import { useState, type FormEvent } from "react";

type PaymentMethod = "mobile_money" | "card";

const gallery = Array.from({ length: 14 }, (_, i) => ({
  image: `child${i + 1}.jpg`,
  title: `Supporting Children ${i + 1}`,
}));

const programs = [
  {
    icon: "❤️",
    title: "Orphan Support",
    text: "We support orphaned children with basic needs, care, education and opportunities for a better future.",
  },
  {
    icon: "🍲",
    title: "Food & Nutrition",
    text: "We help vulnerable children access nutritious meals and the support they need to grow healthy.",
  },
  {
    icon: "♿",
    title: "Children with Disabilities",
    text: "We support children living with disabilities and promote an inclusive environment.",
  },
  {
    icon: "📚",
    title: "Education Support",
    text: "We help vulnerable children access learning opportunities and educational resources.",
  },
];

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [amount, setAmount] = useState("10000");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>("mobile_money");
  const [donating, setDonating] = useState(false);
  const [donationMessage, setDonationMessage] = useState("");
  const [donationError, setDonationError] = useState(false);

  async function handleDonation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setDonationMessage("");
    setDonationError(false);

    const numericAmount = Number(amount);

    if (!Number.isFinite(numericAmount) || numericAmount < 100) {
      setDonationError(true);
      setDonationMessage("The minimum donation is UGX 100.");
      return;
    }

    if (
      paymentMethod === "mobile_money" &&
      !/^\+256\d{9}$/.test(phoneNumber.trim())
    ) {
      setDonationError(true);
      setDonationMessage(
        "Enter a valid Ugandan phone number, e.g. +256712345678."
      );
      return;
    }

    setDonating(true);

    try {
      const response = await fetch("/api/donate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount: numericAmount,
          phone_number: phoneNumber.trim(),
          method: paymentMethod,
        }),
      });

      const result = await response.json();

      if (!response.ok || result.status !== "success") {
        throw new Error(
          result.error ||
            result.message ||
            "We could not start your donation. Please try again."
        );
      }

      if (paymentMethod === "card") {
        const redirectUrl =
          result.data?.redirect_url ||
          result.data?.payment?.redirect_url ||
          result.redirect_url;

        if (redirectUrl) {
          window.location.assign(redirectUrl);
          return;
        }

        setDonationError(true);
        setDonationMessage(
          "MarzPay accepted the request but did not return a card redirect link. Please contact the foundation."
        );
        return;
      }

      setDonationMessage(
        "Payment request sent. Check your phone and approve the Mobile Money prompt. Your donation is not confirmed until MarzPay reports a successful payment."
      );
    } catch (error) {
      setDonationError(true);
      setDonationMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setDonating(false);
    }
  }

  const closeMenu = () => setMenuOpen(false);

  return (
    <main className="min-h-screen bg-white text-gray-800">
      {/* HEADER */}
      <header className="sticky top-0 z-50 border-b border-green-100 bg-white/95 shadow-sm backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <a href="#home" className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-800 text-2xl">
              ❤️
            </div>
            <div>
              <h1 className="text-lg font-extrabold text-green-900">
                HEART OF AFRICA
              </h1>
              <p className="text-xs font-bold uppercase tracking-widest text-orange-600">
                Foundation
              </p>
            </div>
          </a>

          <nav className="hidden items-center gap-6 lg:flex">
            {[
              ["Home", "#home"],
              ["About Us", "#about"],
              ["Our Programs", "#programs"],
              ["Gallery", "#gallery"],
              ["Leadership", "#leadership"],
              ["Contact", "#contact"],
            ].map(([label, link]) => (
              <a
                key={label}
                href={link}
                className="font-semibold text-gray-700 hover:text-green-700"
              >
                {label}
              </a>
            ))}
            <a
              href="#donate"
              className="rounded-full bg-orange-500 px-6 py-3 font-bold text-white hover:bg-orange-600"
            >
              Donate
            </a>
          </nav>

          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            className="rounded-lg bg-green-800 px-4 py-2 text-2xl text-white lg:hidden"
            aria-label="Toggle navigation"
          >
            {menuOpen ? "✕" : "☰"}
          </button>
        </div>

        {menuOpen && (
          <nav className="flex flex-col border-t bg-white px-5 pb-5 lg:hidden">
            {[
              ["Home", "#home"],
              ["About Us", "#about"],
              ["Our Programs", "#programs"],
              ["Gallery", "#gallery"],
              ["Leadership", "#leadership"],
              ["Contact", "#contact"],
              ["Donate", "#donate"],
            ].map(([label, link]) => (
              <a
                key={label}
                href={link}
                onClick={closeMenu}
                className="border-b py-4 font-semibold text-green-900"
              >
                {label}
              </a>
            ))}
          </nav>
        )}
      </header>

      {/* HERO */}
      <section
        id="home"
        className="relative overflow-hidden bg-green-950 text-white"
      >
        <div className="absolute inset-0">
          <img
            src="/images/child1.jpg"
            alt="Children supported by the foundation"
            className="h-full w-full object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-green-950/70" />
        </div>

        <div className="relative mx-auto grid min-h-[650px] max-w-7xl items-center gap-10 px-5 py-20 lg:grid-cols-2">
          <div>
            <p className="mb-5 inline-block rounded-full bg-orange-500 px-5 py-2 text-sm font-bold uppercase tracking-widest">
              Hope • Love • Opportunity
            </p>

            <h2 className="text-5xl font-black leading-tight sm:text-6xl">
              Giving Hope to the
              <span className="block text-orange-400">
                Heart of Africa
              </span>
            </h2>

            <p className="mt-6 max-w-2xl text-lg leading-8 text-green-50">
              Heart of Africa Foundation supports orphans, vulnerable
              children and children with disabilities by providing care,
              food, education and opportunities for a brighter future.
            </p>

            <div className="mt-8 flex flex-col gap-4 sm:flex-row">
              <a
                href="#donate"
                className="rounded-full bg-orange-500 px-8 py-4 text-center font-extrabold text-white hover:bg-orange-600"
              >
                Support Our Mission
              </a>
              <a
                href="#about"
                className="rounded-full border-2 border-white px-8 py-4 text-center font-extrabold hover:bg-white hover:text-green-900"
              >
                Learn More
              </a>
            </div>
          </div>

          <div className="hidden lg:block">
            <img
              src="/images/child2.jpg"
              alt="Children receiving support"
              className="h-[500px] w-full rounded-[2rem] border-8 border-white/20 object-cover shadow-2xl"
            />
          </div>
        </div>
      </section>

      {/* ABOUT */}
      <section id="about" className="bg-white py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 lg:grid-cols-2">
          <img
            src="/images/child3.jpg"
            alt="Children supported by the foundation"
            className="h-[450px] w-full rounded-3xl object-cover shadow-xl"
          />

          <div>
            <p className="font-bold uppercase tracking-widest text-orange-600">
              About Us
            </p>
            <h2 className="mt-3 text-4xl font-black text-green-950">
              Every Child Deserves a Chance
            </h2>

            <p className="mt-6 text-lg leading-8 text-gray-600">
              Heart of Africa Foundation is committed to improving the
              lives of children who face difficult circumstances. We
              believe that every child deserves love, protection,
              education and an opportunity to reach their full potential.
            </p>

            <p className="mt-5 text-lg leading-8 text-gray-600">
              Our work focuses on supporting orphans, vulnerable children
              and children with disabilities across Africa, beginning
              with communities in Uganda.
            </p>

            <div className="mt-8 grid gap-5 sm:grid-cols-2">
              <div className="rounded-2xl bg-green-50 p-6">
                <div className="text-3xl">❤️</div>
                <h3 className="mt-3 text-xl font-extrabold text-green-900">
                  Our Mission
                </h3>
                <p className="mt-2 text-gray-600">
                  To provide hope, care and opportunities to children in
                  need.
                </p>
              </div>

              <div className="rounded-2xl bg-orange-50 p-6">
                <div className="text-3xl">🌍</div>
                <h3 className="mt-3 text-xl font-extrabold text-green-900">
                  Our Vision
                </h3>
                <p className="mt-2 text-gray-600">
                  A future where every African child can live with
                  dignity and hope.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PROGRAMS */}
      <section id="programs" className="bg-green-50 py-20">
        <div className="mx-auto max-w-7xl px-5">
          <div className="mx-auto max-w-3xl text-center">
            <p className="font-bold uppercase tracking-widest text-orange-600">
              What We Do
            </p>
            <h2 className="mt-3 text-4xl font-black text-green-950">
              Our Programs
            </h2>
            <p className="mt-5 text-lg text-gray-600">
              We work with communities to create meaningful and lasting
              change in the lives of children.
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {programs.map((program) => (
              <div
                key={program.title}
                className="rounded-3xl bg-white p-7 shadow-md transition hover:-translate-y-2 hover:shadow-xl"
              >
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-100 text-3xl">
                  {program.icon}
                </div>
                <h3 className="mt-6 text-xl font-extrabold text-green-900">
                  {program.title}
                </h3>
                <p className="mt-3 leading-7 text-gray-600">
                  {program.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* GALLERY */}
      <section id="gallery" className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-5">
          <div className="text-center">
            <p className="font-bold uppercase tracking-widest text-orange-600">
              Our Gallery
            </p>
            <h2 className="mt-3 text-4xl font-black text-green-950">
              Moments of Hope
            </h2>
            <p className="mx-auto mt-5 max-w-3xl text-lg text-gray-600">
              These moments remind us why our work matters and why we
              continue to support children and communities.
            </p>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {gallery.map((item) => (
              <div
                key={item.image}
                className="overflow-hidden rounded-2xl bg-white shadow-md"
              >
                <img
                  src={`/images/${item.image}`}
                  alt={item.title}
                  className="h-64 w-full object-cover transition duration-500 hover:scale-105"
                />
                <div className="p-4">
                  <h3 className="font-bold text-green-900">
                    {item.title}
                  </h3>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

     {/* LEADERSHIP */}
<section id="leadership" className="bg-green-50 py-20">
  <div className="mx-auto max-w-6xl px-5">
    <div className="text-center">
      <p className="font-bold uppercase tracking-widest text-orange-600">
        Our Leadership
      </p>

      <h2 className="mt-3 text-4xl font-black text-green-950">
        Meet Our Leadership
      </h2>

      <p className="mx-auto mt-4 max-w-2xl text-gray-600">
        Meet the dedicated leaders guiding Heart of Africa Foundation
        in its mission to support vulnerable children.
      </p>
    </div>

    <div className="mt-12 grid gap-10 md:grid-cols-2">
      {/* FOUNDATION DIRECTOR */}
      <div className="overflow-hidden rounded-3xl bg-white shadow-xl">
        <img
          src="/owner.jpg"
          alt="Mukisa Abdusalam - Foundation Director"
        className="h-auto w-full object-contain object-center"
        />

        <div className="p-8 text-center">
          <h3 className="text-2xl font-black text-green-950">
            MUKISA ABDUSALAM
          </h3>

          <p className="mt-2 font-bold text-orange-600">
            Foundation Director
          </p>

          <p className="mt-4 leading-8 text-gray-600">
            The Founder and Director of Heart of Africa Foundation,
            providing leadership and direction towards improving
            the lives of vulnerable children.
          </p>
        </div>
      </div>

      {/* EXECUTIVE MANAGER */}
      <div className="overflow-hidden rounded-3xl bg-white shadow-xl">
        <img
          src="/images/manager.jpg"
          alt="Kigenyi Sudais - Executive Manager"
         className="h-auto w-full object-contain object-center"
        />

        <div className="p-8 text-center">
          <h3 className="text-2xl font-black text-green-950">
            KIGENYI SUDAIS
          </h3>

          <p className="mt-2 font-bold text-orange-600">
            Executive Manager
          </p>

          <p className="mt-4 leading-8 text-gray-600">
            The Executive Manager of Heart of Africa Foundation,
            coordinating foundation programs and activities
            in support of vulnerable children.
          </p>
        </div>
      </div>
    </div>
  </div>
</section>

      {/* DONATION */}
      <section id="donate" className="bg-orange-500 py-20">
        <div className="mx-auto max-w-5xl px-5">
          <div className="text-center text-white">
            <p className="font-bold uppercase tracking-widest text-orange-100">
              Make a Difference
            </p>
            <h2 className="mt-3 text-4xl font-black sm:text-5xl">
              Help Us Give a Child Hope
            </h2>
            <p className="mx-auto mt-6 max-w-3xl text-lg leading-8 text-orange-50">
              Your support can help provide food, education, care and
              opportunities to children who need it most. Every
              contribution matters.
            </p>
          </div>

          <form
            onSubmit={handleDonation}
            className="mx-auto mt-10 max-w-2xl rounded-3xl bg-white p-6 shadow-2xl sm:p-10"
          >
            <h3 className="text-2xl font-black text-green-950">
              Donation Details
            </h3>
            <p className="mt-2 text-sm text-gray-600">
              Payments are requested securely through MarzPay. Amounts
              are in Ugandan Shillings (UGX).
            </p>

            <label
              htmlFor="donation-amount"
              className="mt-7 block font-bold text-gray-800"
            >
              Amount to donate (UGX)
            </label>

            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[5000, 10000, 20000, 50000].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setAmount(String(value))}
                  className={`rounded-xl border px-3 py-3 text-sm font-extrabold ${
                    amount === String(value)
                      ? "border-green-800 bg-green-800 text-white"
                      : "border-gray-200 bg-gray-50 text-green-900"
                  }`}
                >
                  {value.toLocaleString("en-UG")}
                </button>
              ))}
            </div>

            <input
              id="donation-amount"
              type="number"
              min="100"
              step="1"
              required
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              className="mt-3 w-full rounded-xl border border-gray-300 px-4 py-4 text-lg font-semibold text-gray-900 outline-none focus:border-green-700"
              placeholder="Enter amount"
            />

            <fieldset className="mt-7">
              <legend className="font-bold text-gray-800">
                Choose payment method
              </legend>

              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod("mobile_money")}
                  className={`rounded-xl border p-4 text-left ${
                    paymentMethod === "mobile_money"
                      ? "border-green-800 bg-green-50 ring-2 ring-green-700"
                      : "border-gray-200"
                  }`}
                >
                  <span className="block font-extrabold text-green-950">
                    Mobile Money
                  </span>
                  <span className="mt-1 block text-sm text-gray-600">
                    MTN MoMo or Airtel Money
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod("card")}
                  className={`rounded-xl border p-4 text-left ${
                    paymentMethod === "card"
                      ? "border-green-800 bg-green-50 ring-2 ring-green-700"
                      : "border-gray-200"
                  }`}
                >
                  <span className="block font-extrabold text-green-950">
                    Bank Card
                  </span>
                  <span className="mt-1 block text-sm text-gray-600">
                    Pay using a supported card
                  </span>
                </button>
              </div>
            </fieldset>

            {paymentMethod === "mobile_money" && (
              <div className="mt-6">
                <label
                  htmlFor="donor-phone"
                  className="block font-bold text-gray-800"
                >
                  Mobile Money phone number
                </label>
                <input
                  id="donor-phone"
                  type="tel"
                  autoComplete="tel"
                  required
                  value={phoneNumber}
                  onChange={(event) => setPhoneNumber(event.target.value)}
                  className="mt-2 w-full rounded-xl border border-gray-300 px-4 py-4 text-gray-900 outline-none focus:border-green-700"
                  placeholder="+256712345678"
                />
                <p className="mt-2 text-sm text-gray-500">
                  Enter the number registered with MTN Mobile Money or
                  Airtel Money, including +256.
                </p>
              </div>
            )}

            {donationMessage && (
              <div
                role="status"
                className={`mt-6 rounded-xl p-4 text-sm leading-6 ${
                  donationError
                    ? "bg-red-50 text-red-800"
                    : "bg-green-50 text-green-900"
                }`}
              >
                {donationMessage}
              </div>
            )}

            <button
              type="submit"
              disabled={donating}
              className="mt-8 w-full rounded-full bg-green-800 px-8 py-4 text-lg font-extrabold text-white shadow-lg hover:bg-green-900 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {donating
                ? "Connecting to MarzPay..."
                : `Donate UGX ${Number(amount || 0).toLocaleString("en-UG")}`}
            </button>

            <p className="mt-4 text-center text-xs leading-5 text-gray-500">
              For Mobile Money, approve the prompt on your phone. A
              submitted request is not proof of a completed donation.
            </p>
          </form>
        </div>
      </section>

      {/* CONTACT */}
      <section id="contact" className="bg-gray-50 py-20">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 lg:grid-cols-2">
          <div>
            <p className="font-bold uppercase tracking-widest text-orange-600">
              Get In Touch
            </p>
            <h2 className="mt-3 text-4xl font-black text-green-950">
              Contact Heart of Africa Foundation
            </h2>
            <p className="mt-6 text-lg leading-8 text-gray-600">
              Would you like to support our work, partner with us or learn
              more about our programs? Get in touch with us.
            </p>

            <div className="mt-8 space-y-5">
              <a
                href="tel:+256740638678"
                className="block rounded-2xl bg-white p-5 shadow-sm"
              >
                <p className="text-sm font-bold uppercase text-gray-500">
                  Phone
                </p>
                <p className="font-bold text-green-900">
                  +256 740 638 678
                </p>
              </a>

              <a
                href="tel:+256753409600"
                className="block rounded-2xl bg-white p-5 shadow-sm"
              >
                <p className="text-sm font-bold uppercase text-gray-500">
                  Phone
                </p>
                <p className="font-bold text-green-900">
                  +256 753 409 600
                </p>
              </a>
            </div>
          </div>

          <img
            src="/images/child14.jpg"
            alt="Children supported by Heart of Africa Foundation"
            className="h-full min-h-[400px] w-full rounded-3xl object-cover shadow-xl"
          />
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-green-950 py-12 text-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 md:grid-cols-3">
          <div>
            <h3 className="text-2xl font-black">
              HEART OF AFRICA FOUNDATION
            </h3>
            <p className="mt-4 leading-7 text-green-100">
              Giving hope, care and opportunities to vulnerable children
              across Africa.
            </p>
          </div>

          <div>
            <h3 className="text-lg font-extrabold text-orange-400">
              Quick Links
            </h3>
            <div className="mt-4 flex flex-col gap-3">
              <a href="#about" className="text-green-100 hover:text-white">
                About Us
              </a>
              <a
                href="#programs"
                className="text-green-100 hover:text-white"
              >
                Our Programs
              </a>
              <a
                href="#gallery"
                className="text-green-100 hover:text-white"
              >
                Gallery
              </a>
              <a
                href="#leadership"
                className="text-green-100 hover:text-white"
              >
                Leadership
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-extrabold text-orange-400">
              Contact Us
            </h3>
            <div className="mt-4 space-y-3 text-green-100">
              <p>+256 740 638 678</p>
              <p>+256 753 409 600</p>
            </div>
          </div>
        </div>

        <div className="mx-auto mt-10 max-w-7xl border-t border-green-800 px-5 pt-6 text-center text-sm text-green-200">
          © {new Date().getFullYear()} Heart of Africa Foundation. All
          rights reserved.
        </div>
      </footer>
    </main>
  );
}