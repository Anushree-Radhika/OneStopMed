export default function AboutPage() {
  return (
    <section className="mx-auto w-full max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
        About Harish and Co.
      </h1>
      <div className="mt-6 space-y-5 text-muted-foreground leading-7">
        <p>
          Harish and Co. is a medicine and pharmacy platform designed to make
          product discovery, ordering, and account management straightforward.
        </p>
        <p>
          Customers can explore the medicine catalogue and stay informed through
          the Harish and Co. blog. A signed-in account provides access to profile
          information, orders, the cart, and wishlists.
        </p>
        <p>
          For questions or communication, use the contact links in the footer.
        </p>
      </div>
    </section>
  );
}
