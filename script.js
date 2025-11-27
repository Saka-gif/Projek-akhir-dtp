        // DOM Elements
        const searchInput = document.getElementById('searchInput');
        const searchButton = document.getElementById('searchButton');
        const searchResultsSection = document.getElementById('searchResultsSection');
        const searchResults = document.getElementById('searchResults');
        const searchEmpty = document.getElementById('searchEmpty');
        const popularMeals = document.getElementById('popularMeals');
        const listPage = document.getElementById('listPage');
        const detailPage = document.getElementById('detailPage');

        // Create Meal Card
        function createMealCard(meal) {
            const card = document.createElement('div');
            card.className = 'meal-card';
            card.onclick = () => showMealDetail(meal.idMeal);
            card.innerHTML = `
                <img src="${meal.strMealThumb}" alt="${meal.strMeal}">
                <div class="meal-info">
                    <div class="meal-name">${meal.strMeal}</div>
                    <div class="meal-category">${meal.strCategory}</div>
                </div>
            `;
            return card;
        }

        // Show Meal Detail
        async function showMealDetail(mealId) {
            listPage.classList.add('hidden');
            detailPage.classList.add('active');
            window.scrollTo(0, 0);

            try {
                const response = await fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${mealId}`);
                const data = await response.json();
                const meal = data.meals[0];

                document.getElementById('detailImage').src = meal.strMealThumb;
                document.getElementById('detailTitle').textContent = meal.strMeal;
                document.getElementById('detailCategory').textContent = meal.strCategory;
                document.getElementById('detailOrigin').textContent = meal.strArea;
                document.getElementById('detailInstructions').textContent = meal.strInstructions;

                const ingredientsHtml = [];
                for (let i = 1; i <= 20; i++) {
                    const ingredient = meal[`strIngredient${i}`];
                    const measure = meal[`strMeasure${i}`];
                    if (ingredient && ingredient.trim()) {
                        ingredientsHtml.push(`
                            <div class="ingredient-item">
                                <span class="ingredient-name">${ingredient}</span>
                                <span class="ingredient-measure">${measure || ''}</span>
                            </div>
                        `);
                    }
                }
                document.getElementById('detailIngredients').innerHTML = ingredientsHtml.join('');

                const youtubeLink = document.getElementById('detailYoutube');
                if (meal.strYoutube) {
                    youtubeLink.href = meal.strYoutube;
                    youtubeLink.classList.remove('hidden');
                } else {
                    youtubeLink.classList.add('hidden');
                }
            } catch (error) {
                console.error('Error fetching meal details:', error);
                alert('Failed to load meal details. Please try again.');
                goBack();
            }
        }

       function goBack() {
    // tutup detail
    detailPage.classList.remove('active');
    listPage.classList.remove('hidden');

    // reset search
    searchInput.value = "";
    searchResultsSection.style.display = "none";

    // tampilkan popular meals
    popularMealsSection.style.display = "block";

    // scroll ke atas
    window.scrollTo(0, 0);
}

        // Fetch Popular Meals - FIXED LIST (tidak random)
        async function fetchPopularMeals() {
            // List ID meals yang tetap (sesuai desain Figma)
            const fixedMealIds = ['52940', '52893', '52772', '52895', '52844', '52932', '52928', '52929', '52943', '52874'];
            
            try {
                for (const mealId of fixedMealIds) {
                    const response = await fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${mealId}`);
                    const data = await response.json();
                    if (data.meals) {
                        popularMeals.appendChild(createMealCard(data.meals[0]));
                    }
                }
            } catch (error) {
                console.error('Error fetching popular meals:', error);
            }
        }

        // Search Meals
        async function searchMeals() {
            const query = searchInput.value.trim();
            if (!query) return;

            searchResultsSection.classList.remove('hidden');
            searchResults.innerHTML = '';
            searchEmpty.classList.add('hidden');
            searchButton.disabled = true;
            searchButton.textContent = 'Searching...';

            try {
                const response = await fetch(`https://www.themealdb.com/api/json/v1/1/search.php?s=${query}`);
                const data = await response.json();

                searchButton.disabled = false;
                searchButton.textContent = 'Search';

                if (data.meals && data.meals.length > 0) {
                    data.meals.forEach(meal => {
                        searchResults.appendChild(createMealCard(meal));
                    });
                } else {
                    searchEmpty.classList.remove('hidden');
                }
            } catch (error) {
                console.error('Error searching meals:', error);
                searchButton.disabled = false;
                searchButton.textContent = 'Search';
                searchEmpty.textContent = 'Failed to search meals. Please try again.';
                searchEmpty.classList.remove('hidden');
            }
        }

        // Event Listeners
        searchButton.addEventListener('click', searchMeals);
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                searchMeals();
            }
        });

        // Initialize
        fetchPopularMeals();