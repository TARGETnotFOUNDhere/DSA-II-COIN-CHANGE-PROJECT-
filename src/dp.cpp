#include "coin_change.h"
#include <algorithm>
#include <climits>

using namespace std;

int dpCoinChange(vector<int> coins, int amount, vector<int>& selectedCoins) {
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

    // Remove duplicate coin denominations
    sort(coins.begin(), coins.end());
    coins.erase(unique(coins.begin(), coins.end()), coins.end());

    // Initialize the DP array with a large value (infinity)
    // We use INT_MAX / 2 so that adding 1 does not cause integer overflow
    const int INF = INT_MAX / 2;
    vector<int> dp(amount + 1, INF);

    // Array to remember which coin was used to reach each amount
    vector<int> parent(amount + 1, -1);

    // 0 coins are needed to make amount 0
    dp[0] = 0;

    // Store minimum coins required for each amount from 1 to target
    for (int i = 1; i <= amount; i++) {
        for (int coin : coins) {
            if (coin <= i && dp[i - coin] != INF) {
                if (1 + dp[i - coin] < dp[i]) {
                    dp[i] = 1 + dp[i - coin];
                    parent[i] = coin;
                }
            }
        }
    }

    // Check whether the target amount can be formed
    if (dp[amount] == INF) {
        return -1;
    }

    // Reconstruct the selected coins by backtracking from amount
    int current = amount;
    while (current > 0) {
        int coinUsed = parent[current];
        selectedCoins.push_back(coinUsed);
        current = current - coinUsed;
    }

    return dp[amount];
}
