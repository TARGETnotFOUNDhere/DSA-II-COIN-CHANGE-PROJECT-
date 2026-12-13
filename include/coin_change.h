#ifndef COIN_CHANGE_H
#define COIN_CHANGE_H

#include <vector>

// Greedy algorithm: returns minimum coins, or -1 if unreachable/invalid
int greedyCoinChange(std::vector<int> coins, int amount, std::vector<int>& selectedCoins);

// Dynamic Programming algorithm: returns minimum coins, or -1 if unreachable/invalid
int dpCoinChange(std::vector<int> coins, int amount, std::vector<int>& selectedCoins);

#endif
