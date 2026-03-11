import random

teams = ["TeamA", "TeamB"]

def predict_match():

    home_win = random.uniform(0.35,0.55)
    draw = random.uniform(0.20,0.30)
    away_win = 1 - home_win - draw

    return {
        "home_win": round(home_win,2),
        "draw": round(draw,2),
        "away_win": round(away_win,2)
    }

if __name__ == "__main__":
    print(predict_match())