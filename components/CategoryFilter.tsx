import React from 'react';

// Icons for different vehicle categories
const SedanIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 mx-auto mb-2" viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M5.421 16.166C3.993 15.65 3 14.417 3 13V9.5a.5.5 0 0 1 .5-.5h17a.5.5 0 0 1 .5.5V13c0 1.417-.993 2.65-2.421 3.166A3.001 3.001 0 0 1 15.5 19a3 3 0 0 1-5.658 1.404A2.997 2.997 0 0 1 4.5 19a3 3 0 0 1 1.079-2.166.5.5 0 0 0-.158-.668zM5 13.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zm14 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM2 8.5V7a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v1.5a.5.5 0 0 1-.5.5h-19a.5.5 0 0 1-.5-.5z"/>
    </svg>
);

const SuvIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
     <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 mx-auto mb-2" viewBox="0 0 24 24" fill="currentColor" {...props}>
        <path d="M4.013 14.11a3.999 3.999 0 0 1-2.026-3.712V7.5a3 3 0 0 1 3-3h14a3 3 0 0 1 3 3v2.898a4 4 0 0 1-2.026 3.712.5.5 0 0 0-.374.487v2.403a.5.5 0 0 1-.5.5h-1a.5.5 0 0 1-.5-.5v-1.5h-9v1.5a.5.5 0 0 1-.5.5h-1a.5.5 0 0 1-.5-.5v-2.403a.5.5 0 0 0-.374-.487zM4.5 17a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zm15 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z" />
    </svg>
);

const LargeSuvIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
     <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 mx-auto mb-2" viewBox="0 0 24 24" fill="currentColor" {...props}>
        <path d="M4.013 14.11a3.999 3.999 0 0 1-2.026-3.712V7.5a3 3 0 0 1 3-3h14a3 3 0 0 1 3 3v2.898a4 4 0 0 1-2.026 3.712.5.5 0 0 0-.374.487v2.903a.5.5 0 0 1-.5.5h-1a.5.5 0 0 1-.5-.5v-2h-9v2a.5.5 0 0 1-.5.5h-1a.5.5 0 0 1-.5-.5v-2.903a.5.5 0 0 0-.374-.487zM4.5 17a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zm15 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z" />
    </svg>
);

const AllIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 mx-auto mb-2" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
    </svg>
);


interface CategoryFilterProps {
    categories: string[];
    selectedCategory: 'todos' | string;
    onSelectCategory: (category: 'todos' | string) => void;
}

const CategoryFilter: React.FC<CategoryFilterProps> = ({ categories, selectedCategory, onSelectCategory }) => {
    
    const getCategoryIcon = (category: string) => {
        const catLower = category.toLowerCase();
        if (catLower.includes('auto')) return <SedanIcon />;
        if (catLower.includes('2 filas')) return <SuvIcon />;
        if (catLower.includes('3 filas')) return <LargeSuvIcon />;
        return <SuvIcon />; // Default icon
    };

    const CategoryButton: React.FC<{category: string | 'todos', label: string}> = ({ category, label }) => {
        const isActive = selectedCategory === category;
        return (
            <button
                onClick={() => onSelectCategory(category)}
                className={`flex-1 flex flex-col items-center justify-center p-4 rounded-lg text-center transition-all duration-300 transform hover:-translate-y-1 w-32
                    ${isActive
                        ? 'bg-primary text-white shadow-lg'
                        : 'bg-white text-neutral-700 shadow-md hover:shadow-xl'
                    }`}
            >
                {category === 'todos' ? <AllIcon /> : getCategoryIcon(label)}
                <span className="font-semibold text-sm mt-1">{label}</span>
            </button>
        );
    };

    return (
        <div className="mb-12 w-full max-w-4xl mx-auto">
            <div className="flex flex-wrap gap-4 justify-center">
                <CategoryButton category="todos" label="Todos" />
                {categories.map(cat => (
                   <CategoryButton key={cat} category={cat} label={cat} />
                ))}
            </div>
        </div>
    );
};

export default CategoryFilter;