from pyamaze import maze, agent, textLabel, COLOR
import heapq
from collections import defaultdict

# search method this


def manhattan(a, b):
    return abs(a[0] - b[0]) + abs(a[1] - b[1])

# searching srat here


def astar(m, start, goal):

    open_heap = [(manhattan(start, goal), 0, start)]
    came_from = {start: None}
    g_score = defaultdict(lambda: float('inf'))
    g_score[start] = 0
    explored = []
    settled = set()

    # Direction map: pyamaze wall keys → row/col deltas
    DIRS = {'N': (-1, 0), 'S': (1, 0), 'E': (0, 1), 'W': (0, -1)}

    while open_heap:
        f, g, current = heapq.heappop(open_heap)

        if current in settled:
            continue
        settled.add(current)
        explored.append(current)

        if current == goal:
            # Reconstruct path as {parent: child} dict (pyamaze tracePath format)
            path = {}
            node = goal
            while came_from[node] is not None:
                path[came_from[node]] = node   # parent -> child
                node = came_from[node]
            return path, explored, dict(g_score)

        r, c = current
        for direction, (dr, dc) in DIRS.items():
            # Check if passage is open in this direction
            if not m.maze_map[(r, c)][direction]:
                continue
            nb = (r + dr, c + dc)
            new_g = g + 1
            if new_g < g_score[nb]:
                g_score[nb] = new_g
                came_from[nb] = current
                heapq.heappush(open_heap,
                               (new_g + manhattan(nb, goal), new_g, nb))

    return {}, explored, dict(g_score)   # no path found


def main():
    ROWS, COLS = 10, 10

    # Create and generate the maze
    # loopPercent=0 → perfect maze (no loops); theme=COLOR.dark for dark bg
    m = maze(ROWS, COLS)
    m.CreateMaze(loopPercent=0, theme=COLOR.dark)

    # pyamaze goal is always top-left cell (1,1) by default;
    # starting is bottom-right (ROWS, COLS)
    START = (ROWS, COLS)
    GOAL = (1, 1)

    # Run A*
    path, explored, g_scores = astar(m, START, GOAL)

    # 1. Explored cells agent (shows search frontier, in cyan/blue)
    a_explored = agent(m, footprints=True, color=COLOR.cyan,
                       filled=True, shape='square')

    # 2. Shortest path agent (yellow, starts at START)
    a_path = agent(m, *START, footprints=True, color=COLOR.yellow,
                   filled=True, shape='square', goal=(GOAL))

    # 3. Final position marker at GOAL (green)
    a_goal = agent(m, *GOAL, color=COLOR.green, filled=True, shape='square')

    # ── Labels ──────────────────────────────────────
    textLabel(m, 'A* Path Length',    len(path))
    textLabel(m, 'Cells Explored',    len(explored))
    textLabel(m, 'Total Cells',        ROWS * COLS)

    m.tracePath(
        {
            a_explored: explored,   # cyan  — A* exploration
            a_path: path,       # yellow — shortest path
        },
        delay=1000      # ms between each step
    )

    m.run()


if __name__ == '__main__':
    main()
