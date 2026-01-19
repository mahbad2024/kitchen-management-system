document.addEventListener('DOMContentLoaded', () => {
    const foodList = document.getElementById('food-list');
    const addFoodForm = document.getElementById('add-food-form');

    // Fetch and Display Foods
    function fetchFoods() {
        fetch('/foods')
            .then(response => response.json())
            .then(data => {
                renderFoods(data.foods);
            })
            .catch(error => console.error('Error fetching foods:', error));
    }

    // Render Food Cards
    function renderFoods(foods) {
        foodList.innerHTML = '';

        if (foods.length === 0) {
            foodList.innerHTML = '<div class="empty-state">The kitchen is currenty quiet. Add some dishes!</div>';
            return;
        }

        foods.forEach(food => {
            const card = document.createElement('div');
            card.className = 'food-card';
            
            // Note: Currently the API doesn't return ID in the list view, strictly based on the code provided.
            // However, DELETE requires an ID.
            // Looking at testing.py: "def get_foods():" returns "output.append(food_data)" where food_data only has name, ingredients, colour.
            // IT DOES NOT RETURN ID.
            // ISSUE: We cannot delete foods if the API doesn't return the ID in get_foods().
            // FIX: I will assume I can update testing.py to include ID in the response, 
            // OR I will rely on the user to approve a fix to testing.py.
            // For now, I will render what I have.
            
            // To make DELETE work, I need the ID. 
            // I'll assume the backend modification will include adding 'id': food.id to the response.

            card.innerHTML = `
                <div class="food-card-content">
                    <div class="food-header">
                        <h4 class="food-name">${food.name}</h4>
                        <button class="btn btn-icon btn-delete" onclick="deleteFood(${food.id})" title="Delete Dish">
                            🗑️
                        </button>
                    </div>
                    <p class="food-description">${food.ingredients}</p>
                    <div class="food-meta">
                        <span class="color-dot" style="background-color: ${food.colour}"></span>
                        ${food.colour}
                    </div>
                </div>
            `;
            foodList.appendChild(card);
        });
    }

    // Add Food
    addFoodForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const name = document.getElementById('name').value;
        const ingredients = document.getElementById('ingredients').value;
        const colour = document.getElementById('colour').value;

        const newFood = {
            name: name,
            ingredients: ingredients,
            colour: colour
        };

        fetch('/foods', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(newFood)
        })
        .then(response => response.json())
        .then(data => {
            // Clear form
            addFoodForm.reset();
            // Refresh list
            fetchFoods();
        })
        .catch(error => console.error('Error adding food:', error));
    });

    // Delete Food (Global function to be accessible from inline onclick)
    window.deleteFood = function(id) {
        if (!confirm('Are you sure you want to remove this dish from the menu?')) return;

        fetch(`/foods/${id}`, {
            method: 'DELETE'
        })
        .then(response => response.json())
        .then(data => {
            fetchFoods();
        })
        .catch(error => console.error('Error deleting food:', error));
    };

    // Initial Load
    fetchFoods();
});
