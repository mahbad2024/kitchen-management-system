from flask import Flask, request, render_template
from flask_sqlalchemy import SQLAlchemy

app = Flask(__name__)

app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///data.db'

#init db
db = SQLAlchemy(app)

class Food(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(80), nullable=False)
    ingredients = db.Column(db.String(200), nullable=False)
    colour = db.Column(db.String(50))

    def __repr__(self):
        return f"{self.name} - The ingredients are {self.ingredients} and the colour is {self.colour}"

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/foods')
def get_foods():
    foods = Food.query.all()

    output = []
    for food in foods:
        food_data = {
            "id": food.id,
            "name": food.name,
            "ingredients": food.ingredients,
            "colour": food.colour
        }
        output.append(food_data)
    return {"foods": output}
    
@app.route('/foods/<id>')
def get_food(id):
    food = Food.query.get_or_404(id)
    return {
            "name": food.name,
            "ingredients": food.ingredients,
            "colour": food.colour
        }
    
@app.route('/foods', methods=['POST'])
def add_food():
    food = Food(name=request.json['name'], ingredients=request.json['ingredients'], colour=request.json['colour'])
    db.session.add(food)
    db.session.commit()
    return {'id': food.id}

@app.route('/foods/<int:id>', methods=['PUT'])
def update_food(id):
    food = Food.query.get(id)

    if food is None:
        return {'error': 'food not found'}

    food.name = request.json.get('name', food.name)
    food.ingredients = request.json.get('ingredients', food.ingredients)
    food.colour = request.json.get('colour', food.colour)

    db.session.commit()
    return {
            "name": food.name,
            "ingredients": food.ingredients,
            "colour": food.colour
        }

@app.route('/foods/<id>', methods=['DELETE'])
def delete_food(id):
    food = Food.query.get(id)

    if food is None:
        return {'error': 'food not found'}
    db.session.delete(food)
    db.session.commit()
    return {'message': '@fantabulous'}

#Run Server
if __name__ == '__main__':
    with app.app_context():
        db.create_all()  # ✅ Create tables before starting
        print("Database tables created!")
    app.run(debug=True, port=5002)