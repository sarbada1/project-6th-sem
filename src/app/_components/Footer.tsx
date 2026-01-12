import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-background border-t">
      <div className="container mx-auto px-4 py-8 md:py-6">
        <div className="flex flex-wrap gap-8 justify-between">
          <div className="flex flex-wrap gap-8">
            {["Company", "Legal", "More"].map((category) => (
              <div key={category}>
                <h3 className="font-semibold mb-4">{category}</h3>
                <ul className="space-y-2">
                  {[
                    "About",
                    "Terms of Service",
                    "Privacy Policy",
                    "Contact",
                    "Careers",
                    "Blog",
                  ]
                    .slice(0, 3)
                    .map((item) => (
                      <li key={item}>
                        <Link
                          href={`/${item.toLowerCase().replace(" ", "-")}`}
                          className="hover:underline"
                        >
                          {item}
                        </Link>
                      </li>
                    ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-8 text-left">
          <p className="text-sm text-muted-foreground">
            © 2024 Travel Matchmaking Site
          </p>
        </div>
      </div>
    </footer>
  );
}
