export const buildSortQuery = (sortParam) => {
  if (!sortParam) return { createdAt: -1 };

  const sortMap = {
    price: { price: 1 },
    "-price": { price: -1 },
    title: { title: 1 },
    "-title": { title: -1 },
    rating: { "rating.average": 1 },     // ✅ FIXED
    "-rating": { "rating.average": -1 }, // ✅ FIXED
    createdAt: { createdAt: 1 },
    "-createdAt": { createdAt: -1 },
  };

  return sortMap[sortParam] || { createdAt: -1 };
};