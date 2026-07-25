const categories = [
  {
    label: "Electronics",
    count: "120 Products",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&auto=format&fit=crop&q=80",
  },
  {
    label: "Fashion",
    count: "85 Products",
    image: "https://images.unsplash.com/photo-1445205170230-053b83016050?w=500&auto=format&fit=crop&q=80",
  },
  {
    label: "Home",
    count: "64 Products",
    image: "https://images.unsplash.com/photo-1513694203232-719a280e022f?w=500&auto=format&fit=crop&q=80",
  },
  {
    label: "Beauty",
    count: "42 Products",
    image: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=500&auto=format&fit=crop&q=80",
  },
  {
    label: "Books",
    count: "95 Products",
    image: "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=500&auto=format&fit=crop&q=80",
  },
  {
    label: "Gaming",
    count: "50 Products",
    image: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=500&auto=format&fit=crop&q=80",
  },
  {
    label: "Accessories",
    count: "78 Products",
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop&q=80",
  },
];

const CategoryGrid = ({ selectedCategory, onSelectCategory }) => {
  return (
    <div className="mb-12">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-[#0F172A] tracking-tight">Shop by Department</h2>
          <p className="text-xs text-[#475569] mt-0.5">Explore premium curated categories</p>
        </div>
        {selectedCategory && (
          <button
            onClick={() => onSelectCategory("")}
            className="text-xs font-semibold text-[#1E3A8A] hover:underline"
          >
            Show All Categories
          </button>
        )}
      </div>

      {/* Horizontally scrollable on mobile, grid on desktop */}
      <div className="flex overflow-x-auto gap-4 pb-4 scrollbar-none sm:grid sm:grid-cols-4 lg:grid-cols-7 snap-x">
        {categories.map((cat) => {
          const isSelected = selectedCategory === cat.label;
          return (
            <button
              key={cat.label}
              onClick={() => onSelectCategory(isSelected ? "" : cat.label)}
              className={`snap-start flex-shrink-0 w-36 sm:w-auto relative rounded-2xl overflow-hidden border transition-all duration-300 text-left group bg-white shadow-xs ${
                isSelected
                  ? "ring-2 ring-[#1E3A8A] border-[#1E3A8A] shadow-md scale-102"
                  : "border-slate-200/80 hover:border-slate-300 hover:shadow-xl hover:-translate-y-1"
              }`}
            >
              {/* Category Image Cover Frame */}
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
                <img
                  src={cat.image}
                  alt={cat.label}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />
              </div>

              {/* Category Title & Product Count Overlay */}
              <div className="p-3.5 space-y-0.5">
                <h3 className="font-bold text-xs text-[#0F172A] truncate">
                  {cat.label}
                </h3>
                <p className="text-[10px] font-medium text-slate-500">
                  {cat.count}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default CategoryGrid;
