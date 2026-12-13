#include "coin_change.h"
#include <iostream>
#include <vector>

using namespace std;

// Helper function to print the selected coins
void printCoins(const vector<int>& coins) {
    cout << "[ ";
    for (int c : coins) {
        cout << c << " ";
    }
    cout << "]";
}

int main() {
    cout << "=== Minimum Coin Change at a Vending Machine (DSA-II Case Study 40) ===" << endl;

    int n;
    cout << "Enter number of coin denominations: ";
    cin >> n;

    if (n <= 0) {
        cout << "Invalid input: number of denominations must be positive." << endl;
        return 1;
    }

    vector<int> coins(n);
    cout << "Enter the coin denominations: ";
    for (int i = 0; i < n; i++) {
        cin >> coins[i];
    }

    int amount;
    cout << "Enter target amount: ";
    cin >> amount;

    vector<int> greedyCoins;
    vector<int> dpCoins;

    // Call Greedy and Dynamic Programming functions
    int greedyCount = greedyCoinChange(coins, amount, greedyCoins);
    int dpCount = dpCoinChange(coins, amount, dpCoins);

    cout << "\n--- Results ---" << endl;

    // Display Greedy result
    if (greedyCount == -1) {
        cout << "Greedy Algorithm       : Unreachable or Invalid Input" << endl;
    } else {
        cout << "Greedy Algorithm       : " << greedyCount << " coin(s) -> ";
        printCoins(greedyCoins);
        cout << endl;
    }

    // Display Dynamic Programming result
    if (dpCount == -1) {
        cout << "Dynamic Programming    : Unreachable or Invalid Input" << endl;
    } else {
        cout << "Dynamic Programming    : " << dpCount << " coin(s) -> ";
        printCoins(dpCoins);
        cout << endl;
    }

    // Clearly identify the optimal result
    if (dpCount != -1 && greedyCount != -1) {
        if (dpCount < greedyCount) {
            cout << "\nConclusion: Dynamic Programming is OPTIMAL (saved "
                 << (greedyCount - dpCount) << " coin(s))." << endl;
        } else {
            cout << "\nConclusion: Both algorithms found the same minimum ("
                 << dpCount << " coin(s))." << endl;
        }
    }

    return 0;
}
