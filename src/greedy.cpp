#include "coin_change.h"
#include <algorithm>

using namespace std;

int greedyCoinChange(vector<int> coins, int amount, vector<int>& selectedCoins) {
    selectedCoins.clear();

    // Check for invalid inputs
    if (amount < 0 || coins.empty()) {
        return -1;
    }
    for (int c : coins) {
        if (c <= 0) {
            return -1;
        }
    }

    // Base case: amount 0 needs 0 coins
    if (amount == 0) {
        return 0;
    }

    // Sort coins from largest to smallest
    sort(coins.rbegin(), coins.rend());

    // Remove duplicate coin denominations
    coins.erase(unique(coins.begin(), coins.end()), coins.end());

    int remaining = amount;

    // Select the largest possible coin repeatedly
    for (int coin : coins) {
        while (remaining >= coin) {
            remaining = remaining - coin;
            selectedCoins.push_back(coin);
        }
    }

    // Check whether the amount was formed completely
    if (remaining != 0) {
        selectedCoins.clear();
        return -1;
    }

    return selectedCoins.size();
}
