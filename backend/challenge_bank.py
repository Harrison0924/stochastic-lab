"""Original challenges and stable milestone keys."""
import numpy as np
from challenge_types import Puzzle, adjust, choice, grid, mask, pick, rotated, VARIANTS
from transfer_bank import EXTRA

def arrays(v):
    rank = [2,3,1][v]
    r,c = [(2,3),(3,2),(2,4)][v]
    s = [2,2,3]
    pos = [(1,0,2),(0,1,1),(1,1,0)][v]
    k = int(np.ravel_multi_index(pos,s))
    ids = np.take(np.arange(12).reshape(s),[1,0,1][v],axis=[1,2,0][v]).flatten().tolist()
    axis = ["row 1","column 0","layer 1"][v]
    return [
      Puzzle("Count axes",f"How many positions tell you where a number is? Choose the object that needs exactly {rank} {'index' if rank == 1 else 'indices'}.",
        pick(["One reading","One list","One table","A stack"],shapes=[[],[3],[2,3],[2,2,3]]),[rank],
        "Count directions you must specify. Six entries can still have just two axes.",
        ("Can you name an entry by its position alone?","A table needs a row and a column.","A stack adds a layer before row and column."),
        f"A single number takes zero indices, a list one, a table two and a stack three. Here you need {rank}.",
        "Count the coordinates needed to retrieve a reading before writing an index."),
      Puzzle("Build a shape",f"Each morning gets one row. Make a table for {r} mornings with {c} readings per morning.",
        adjust(["Rows","Columns"],[1,2],1,4,view="shape"),[r,c],
        "Rows run across the page. Count the mornings down the page and readings across it.",
        ("One morning occupies one row.","Count downward first.","The first number in a shape gives the number of rows here."),
        f"Shape ({r}, {c}) has {r} × {c} = {r*c} entries. Reversing the axes would swap their roles.",
        "Consistent row order keeps measurements from the same morning together."),
      Puzzle("Locate a reading",f"Find [{', '.join(map(str,pos))}] in the stack. Read the numbers as layer, row, column. Each starts at 0.",
        grid(list(range(1,13)),3,shape=s,tensor=True),mask(12,[k]),
        "Read the three positions in order. The first selects a table, the last a column.",
        ("Each layer starts a fresh table.",f"Start on layer {pos[0]}.",f"Stay on row {pos[1]} of that layer. Count columns from zero."),
        f"Skip {pos[0]} × 6 entries, then {pos[1]} × 3, then {pos[2]}. Flat position {k} holds {k+1}.",
        "An index describes a location. Its value can change while the location stays fixed."),
      Puzzle("Extract a slice",f"Select every number in {axis}, across the whole stack. Count from 0.",
        grid(list(range(1,13)),3,shape=s,tensor=True),mask(12,ids),
        "A slice fixes only one coordinate. Check whether you accidentally changed it or fixed two.",
        ("Look for the same label in each table.","Keep the named position. The two other positions can vary.",f"First find {axis}. Include every possible position along both other axes."),
        f"Fixing {axis} retains {', '.join(str(i+1) for i in ids)}. There are {len(ids)} values across the two remaining axes.",
        "This extracts a consistent part of a measurement log without mixing positions.")
    ]

def calibration(v):
    a=np.arange(1,7).reshape(2,3)+v
    j=[1,2,0][v]
    offsets=rotated([3,1,5],v)
    target=(a[0]+offsets).tolist()
    good=a.tolist()
    repair=rotated(["(2, 1)","(2,)","(1, 2)"],v)
    return [
      Puzzle("Follow a column offset",f"Only sensor {j} needs a correction of +4. Select all readings that will change.",
        grid(a.flatten().tolist(),3,heads=["Sensor 0","Sensor 1","Sensor 2"],rowNames=["Dawn","Noon"],offsets=[4*int(i==j) for i in range(3)]),
        mask(6,[j,j+3]),"The correction is tied to a sensor, not a time. Check the column above each selected cell.",
        ("Each sensor occupies one column.","Both times use the correction at the top of that sensor’s column.",f"Follow +4 from the top of column {j} down through the table."),
        f"At dawn {a[0,j]} + 4 = {a[0,j]+4}. At noon {a[1,j]} + 4 = {a[1,j]+4}. The other columns receive zero.",
        "A length-three offset aligns with the trailing axis of a (2, 3) table."),
      Puzzle("Align corrections","Match the numbers above the sensors to the targets. Add each correction to its column in the first row.",
        dict(kind="align",initial=[0,0,0],tiles=[1,3,5],matrix=good,target=target),offsets,
        "Subtract each original reading from its target. Each offset belongs to a column and is used once.",
        ("Look only at the first time for now.","Pair each target with the reading directly below it.",f"The first target needs {target[0]} − {a[0,0]} = {offsets[0]}."),
        f"Target minus first row gives {offsets}. The same offsets applied to the next row give {(a[1]+offsets).tolist()}.",
        "One calibration vector corrects both rows without needing a second set of offsets."),
      Puzzle("Repair incompatible shapes","Two offsets let us add a different number to each row. Which shape works with this 2-row, 3-column table?",
        pick(repair,matrix=good),[repair.index("(2, 1)")],
        "The final length 2 clashes with 3. Move the two offsets to the row axis.",
        ("Align axis lengths from the right.","Lengths can match or one can be 1.","A last axis of length 1 can expand across all three columns."),
        "(2, 1) aligns 2 with 2 and stretches 1 across 3. A plain (2,) starts at the trailing axis, where 2 conflicts with 3.",
        "A column of two corrections can remove two different daily biases."),
      Puzzle("Calibrate two days","Add one number to all dawn readings and another to all noon readings. Make each row average 5.",
        adjust(["Dawn","Noon"],[0,0],-5,5,view="rows",matrix=good),[int(5-x) for x in a.mean(1)],
        "Each row needs its own difference from 5. Adding k to every reading raises its mean by k.",
        ("Find a row average.","Adding one constant leaves the gaps between readings in that row unchanged.",f"Dawn has mean {a[0].mean():g}. Its correction is 5 minus that mean."),
        f"Row means {a.mean(1).tolist()} require offsets {(5-a.mean(1)).tolist()}. Each corrected row totals 15.",
        "Both days now share a baseline. Differences among sensors on the same day are preserved.")
    ]

def reductions(v):
    a=np.arange(1,7).reshape(2,3)+v
    j=[1,0,2][v]
    layer=np.arange(1,13).reshape(2,2,3)
    axis=[0,2,1][v]
    keys=["layer","column","row"]
    coords=[(0,1),(1,0),(0,2)][v]
    ids=np.moveaxis(layer,axis,-1)[coords].tolist()
    return [
      Puzzle("Choose contributors",f"We need the two-day total for meter {j}. Select all readings that go into it.",
        grid(a.flatten().tolist(),3,heads=["Meter 0","Meter 1","Meter 2"],rowNames=["Mon","Tue"]),mask(6,[j,j+3]),
        "Adding across a day mixes meters. Keep the meter label fixed while time varies.",
        ("What should the answer still describe?","Keep one column label.",f"Start with meter {j} on Monday. Find the same meter on Tuesday."),
        f"Sum over rows (axis 0). {a[0,j]} + {a[1,j]} = {a[:,j].sum()}. Shape (2, 3) becomes (3,).",
        "This gives one consumption total per meter.",),
      Puzzle("Predict a reduction","We want one total for each day. Which operation adds the right readings?",
        pick(["Sum axis 0","Sum all","Sum axis 1"],matrix=a.tolist(),legend="Rows are days · columns are meters",animate=True),[2],
        "Which names should survive? A grand total loses both days. Adding down the table keeps meters.",
        ("You want two results.","Keep the row axis.","Combine the three readings across Monday first."),
        f"Axis 1 disappears. The row sums are {a.sum(1).tolist()}, shape (2,). Axis 0 would give {a.sum(0).tolist()}.",
        "Daily totals reveal which day consumed more energy."),
      Puzzle("Reduce a stack",f"Sum over the {keys[v]} axis. Which numbers add up to the entry at [{coords[0]}, {coords[1]}]? Count from 0.",
        grid(layer.flatten().tolist(),3,shape=[2,2,3],tensor=True,reduceAxis=axis),mask(12,[i-1 for i in ids]),
        "The output indices fix the surviving axes in their original order. Only the removed coordinate varies.",
        ("Start with layer, row, column.",f"Cross out {keys[v]} before placing the output indices.",f"Begin with reading {ids[0]}. Change only the {keys[v]} index."),
        f"Axis {axis} disappears, leaving shape {layer.sum(axis).shape}. {' + '.join(map(str,ids))} = {sum(ids)}.",
        "You can combine repeated observations while keeping their locations separate."),
      choice("Choose a summary","A freezer must stay at or below −2 °C. Which one number tells us if it ever got too warm?",v,
        ["Maximum","Mean","Minimum"],["A cold reading can hide a warm one in an average.","The minimum reports the coldest point."],
        ("One warm reading is enough.","Which end of the number line is warmer?","Compare −5 and −1. Only one exceeds −2."),
        "The largest reading is −1 °C. It exceeds −2 °C even though the average stays colder.",
        "A threshold violation needs an extreme value, while a typical reading calls for a different summary.",matrix=[[-6,-4,-1],[-5,-3,-5]])
    ]


def linear(v):
    target=5+v
    a=np.array([[1,2,3],[2,0,1]])+v
    b=np.array([[3,2],[1,4],[2,1]])
    r,c=[(1,0),(0,1),(1,1)][v]
    products=(a[r]*b[:,c]).tolist()
    x,y=[(2,1),(-1,2),(1,-2)][v]
    def dot(ans):
        if ans==[0,0]:
            return "The zero arrow has no direction. Make a visible arrow."
        return "" if 2*ans[0]+ans[1]==target else f"Your contributions total {2*ans[0]+ans[1]}. A horizontal unit counts twice, a vertical unit once."
    def orthogonal(ans):
        if ans==[0,0]:
            return "The zero vector has zero dot product but no direction. Choose a nonzero arrow."
        return "" if x*ans[0]+y*ans[1]==0 else f"The dot product is {x*ans[0]+y*ans[1]}. For a right angle the two contributions must cancel."
    return [
      Puzzle("Balance contributions",f"Move the teal arrow u so its dot product with [2, 1] is {target}.",
        adjust(["Horizontal","Vertical"],[1,0],-4,4,view="vector",fixed=[2,1]),[2,target-4],
        "Products are added after matching components.",("The two coordinates have different weights.","Moving one step right adds 2 to the first product. The second stays fixed.","Two steps right contribute 2 × 2 = 4. What remains?"),
        f"One solution is [2, {target-4}]. Its score is 2 × 2 + 1 × {target-4} = {target}. Other pairs work too.",
        "Different bundles can have the same weighted cost.",dot,
        lambda a:f"Your [{a[0]}, {a[1]}] gives 2 × ({a[0]}) + 1 × ({a[1]}) = {target}. Increasing the first component by one and decreasing the second by two preserves the score."),
      Puzzle("Identify a perpendicular direction","Make the teal arrow perpendicular to the amber arrow. They should meet at 90°.",
        adjust(["Horizontal","Vertical"],[1,0],-4,4,view="vector",fixed=[x,y]),[-y,x],
        "A zero dot product alone allows a zero vector.",("Both arrows need a direction.","The two signed products must cancel.","Exchange the coordinates, then change one sign."),
        f"One right-angle direction is [{-y}, {x}]. The products {x*-y} and {y*x} cancel.",
        "A perpendicular move makes no progress along the original direction.",orthogonal,
        lambda a:f"Your arrow has nonzero length. The products {x*a[0]} and {y*a[1]} cancel to zero, so the angle is 90°."),
      Puzzle("Trace a matrix product",f"Find row {r}, column {c} of A × B. Select the entries from both tables used for that cell, even zeros. Count from 0.",
        dict(kind="product",initial=[0]*12,min=0,max=1,left=a.tolist(),right=b.tolist()),mask(12,[3*r+j for j in range(3)]+[6+2*j+c for j in range(3)]),
        "The first output index chooses one row of A. The second chooses one column of B. Do not choose matching flat positions.",
        ("Use three pairs.","Keep a row fixed on the left and a column fixed on the right.",f"Start with A[{r}, 0] and B[0, {c}]."),
        f"Pair {a[r].tolist()} with {b[:,c].tolist()}. Contributions {' + '.join(map(str,products))} = {sum(products)}.",
        "One row of quantities can be priced against several columns of rates."),
      Puzzle("Construct a transformation","Turn the grid 90° counterclockwise. Set the new directions for one step right and one step up.",
        adjust(["Top left","Top right","Bottom left","Bottom right"],[1,0,0,1],-1,1,view="basis"),[0,-1,1,0],
        "Each column is the destination of a basis arrow. A clockwise turn sends right down instead.",
        ("Try changing only the first column.","The horizontal unit vector picks out column one.","The first column should be [0, 1] from top to bottom."),
        "The columns are [0, 1] and [−1, 0]. The result on (x,y) is (−y,x).",
        "This reorients coordinates while preserving distances.")
    ]

def calculus(v):
    m=[1,-1,2][v]
    c=[1,2,-1][v]
    x=[1,-1,0][v]
    u,w=[(2,1),(-2,1),(1,-2)][v]
    def downhill(a):
        slope=2*(a[0]*u+a[1]*w)
        return "" if slope<0 else "A zero move changes nothing." if not any(a) else f"Your direction gives slope {slope}. A positive slope climbs. A zero slope is flat to first order."
    return [
      Puzzle("Fit a straight line","Change the slope and starting height until the line goes through both dots.",
        adjust(["Slope","Height at zero"],[0,0],-3,3,view="line",points=[[0,c],[2,2*m+c]]),[m,c],
        "At x = 0 only the starting height matters. Then compare vertical change with horizontal change.",
        ("Begin at the vertical axis.","The measurements are two horizontal steps apart.",f"Start at height {c}. Divide the change in height by two."),
        f"Rise {2*m} over 2 gives slope {m}. The line is y = {m}x + ({c}).",
        "A fixed charge and a constant rate can be inferred from two bills."),
      Puzzle("Read a local slope",f"Slide along y = x². Where does the line touching the curve have slope {2*x}?",
        adjust(["Contact x"],[2],-2,2,view="tangent"),[x],
        "The height is x squared. The slope measures a change in height per horizontal step.",
        ("Look at the tilt instead of the height.","Left of the minimum the tangent descends.","Here the slope is twice the horizontal coordinate."),
        f"At x = {x} the height is {x*x} and the derivative 2x is {2*x}.",
        "A reading and its rate of change answer different questions."),
      Puzzle("Choose a descent direction",f"You are at ({u}, {w}) on the bowl shaped like x² + y². Point the arrow so a small step takes you downhill.",
        adjust(["Horizontal","Vertical"],[0,0],-3,3,view="bowl",fixed=[u,w]),[-u,-w],
        "Going with the gradient increases height.",("The center is lowest.","Compare the arrow with the direction back to the origin.",f"The gradient is [{2*u}, {2*w}]. Its dot product with a downhill direction is negative."),
        f"One direction is [{-u}, {-w}]. Its slope is {2*u*(-u)+2*w*(-w)}. Every negative slope works for a sufficiently short step.",
        "A useful improvement can come from many directions. Large steps can still overshoot.",downhill,
        lambda a:f"The gradient [{2*u}, {2*w}] dotted with {a} gives {2*u*a[0]} + ({2*w*a[1]}) = {2*(a[0]*u+a[1]*w)}. The negative slope means a short move along your arrow lowers the height.")
    ]

# Stable ordering within each deck is part of the record format.
DECKS = {
    "arrays": ("Shapes and slices","foundations","arrays",arrays),
    "broadcast": ("Broadcasting","foundations","broadcast",calibration),
    "reduce": ("Reductions","foundations","broadcast",reductions),
    "linear": ("Vectors and matrices","foundations","matrices",linear),
    "calculus": ("Slopes and directions","foundations","tangent",calculus),
}


def distributions(v):
    total=6+2*v
    def mass(ans):
        l,m,r=ans
        if sum(ans)!=total:
            return f"You assigned {sum(ans)} tickets. Each of the {total} equally likely tickets needs exactly one outcome."
        if m+2*r!=total:
            return f"The weighted sum is {m+2*r} across {total} tickets. To average one hour, balance the two extremes."
        return "" if l*r else "The average works. Give both an early and a late arrival a chance."
    plots=[[.5,0,.5],[0,1,0],[.25,.5,.25]]
    titles=["Half at each end","All at one hour","Half in the middle"]
    left=[1,0,2][v]
    return [
      Puzzle("Allocate probability",f"Split {total} equally likely tickets across the delays. Make the average 1 hour. Both 0 and 2 hours must still be possible.",
        adjust(["0 h","1 h","2 h"],[0,1,0],0,total,view="mass"),[1,total-2,1],
        "Balance the spread as well as the total.",("Each ticket is equally likely.","A zero-hour ticket cancels one two-hour ticket around the mean.","Start by placing one ticket at each end. The middle adds no imbalance."),
        f"One solution uses 1, {total-2}, 1. Total delay = 0 + {total-2} + 2 = {total} hours. Divide by {total} tickets.",
        "Many distributions share a mean. Their late-delivery risk may differ.",mass,
        lambda a:f"Your {total} tickets give (0 × {a[0]} + 1 × {a[1]} + 2 × {a[2]}) / {total} = 1 hour. A two-hour delay occurs on {a[2]}/{total} of the tickets."),
      Puzzle("Compare spread","Each plan has a mean delay of 1 hour. Which has the largest spread, measured by variance?",
        pick(rotated(titles,v),plots=rotated(plots,v),legend="Bar heights give probabilities at 0, 1 and 2 hours."),[rotated(titles,v).index(titles[0])],
        "A tall middle bar concentrates mass at the mean, where squared distance is zero.",
        ("Compare distances to one hour.","Both outside bars are one hour from the mean.","Moving mass from the middle to either end increases the weighted squared distance."),
        "A delay of 1 hour is at the mean. Delays of 0 and 2 are each 1 hour away. Square the gaps. The average is 1 if all trips are at the ends, 0 if all are in the middle and 0.5 if half are in the middle. The units are hours squared.",
        "Choosing by mean alone can miss an unreliable service."),
      Puzzle("Measure area",f"Arrival is equally likely anywhere from hour 0 to hour 4. Shade the two hours from {left} to {left+2}.",
        grid(["0–1","1–2","2–3","3–4"],4,density=True),mask(4,[left,left+1]),
        "One tile represents a whole hour. A point on the boundary adds no extra probability.",
        ("Read the endpoints on each tile.","The height is 1/4 per hour.","Start with the tile whose left endpoint equals the requested start."),
        f"Shade [{left}, {left+2}]. Area = 2 hours × 0.25 per hour = 0.5 probability. The height tells us how much chance there is per hour. The area gives the chance.",
        "The chance of arriving during a time window is the area over that window.")
    ]

def population(v):
    hits=[8,6,9][v]
    false=[3,4,2][v]
    return grid([hits,10-hits,false,30-false],2,heads=["Alarm","Quiet"],rowNames=["Fault","Fine"]),hits,false

def conditioning(v):
    table,h,f=population(v)
    return [
      Puzzle("Restrict the population","Of the units that sound an alarm, what share have a fault? Select the groups you would count on the bottom of the fraction.",
        table,[1,0,1,0],"Selecting the fault row answers how often faults trigger alarms. Which events were observed?",
        ("Start with the word ‘among’.","Hold the alarm status fixed.","A genuine alarm belongs. Could a false alarm have been heard too?"),
        f"Keep both alarm cells. The group has {h} + {f} = {h+f} observations. The fraction with a fault is {h}/{h+f}.",
        "This estimates the risk a technician faces after hearing an alarm."),
      Puzzle("Separate missed faults","Find the units with a fault that did not sound an alarm.",
        table,[0,1,0,0],"A false alarm sounds on a working unit. A missed fault has the opposite combination.",
        ("Find the actual equipment state first.","Look along the fault row.","The missed cases are silent."),
        f"Of ten faults, {h} sounded. The remaining 10 − {h} = {10-h} were quiet.",
        "Missed faults guide safety checks even if alarms are rare."),
      Puzzle("Construct independence","Set alarm counts for 10 faulty and 30 working units. Make the same fraction in each group sound an alarm. Keep it between 0% and 100%, excluding both ends.",
        adjust(["Alarms among 10 faulty","Alarms among 30 working"],[1,1],0,9,view="counts"),[2,6],
        "Equal counts are different rates in unequal groups.",
        ("Divide each count by its own population.","The working group is three times as large.","One fault alarm out of ten would require the same fraction of thirty."),
        "For example 2/10 = 6/30 = 20%. Knowing the alarm then leaves the fault probability unchanged.",
        "A sensor with equal conditional rates supplies no information about faults.",
        lambda a:"" if a[0]>0 and 3*a[0]==a[1] else f"Compare {a[0]}/10 with {a[1]}/30. Equal positive fractions require scaling both numerator and denominator together.",
        lambda a:f"Both groups sound at the same rate, {a[0]}/10 = {a[1]}/30. Among alarms the fault share is {a[0]}/{sum(a)}, equal to the original 10/40.")
    ]

def inference(v):
    table,h,f=population(v)
    n=h+f
    return [
      choice("Update the prior","A unit triggers an alarm. Compared with before the alarm, how likely is a fault now?",v,
        ["Higher","Unchanged","Lower"],["An uninformative alarm would be equally likely in both groups.","False alarms weaken the signal. Compare the two alarm rates before deciding its direction."],
        ("Start from 10 faults in 40 units.","Compare alarms per fault with alarms per working unit.",f"Among faults the alarm rate is {h}/10. Among working units it is {f}/30."),
        f"The prior is 10/40. The alarm group gives {h}/({h}+{f}), which is larger.",
        "An alarm can raise the risk even when some alarms are false.",matrix=[table['cells'][:2],table['cells'][2:]],legend="Faulty, then working · alarms on the left, quiet on the right"),
      Puzzle("Build a posterior","What fraction of alarms come from faulty units? Select what to count on top and on the bottom of the fraction.",
        grid([h,f,10-h,30-f]*2,4,heads=["True alarm","False alarm","Missed fault","Quiet, OK"],
             rowNames=["Top","Base"],fraction=True),[1,0,0,0,1,1,0,0],
        "Count true and false alarms in the denominator. Missed faults were quiet.",
        ("What new information is known?","Only units with an alarm remain.","The top count is the number of true alarms."),
        f"Out of 40, {h}/40 are true alarms. Divide by ({h}+{f})/40 to get {h}/{n}.",
        "This fraction estimates the fault chance conditional on the observed alarm.",
        lambda a:"Quiet units did not trigger the alarm. Check the missed and working groups." if any(a[i] for i in (2,3,6,7))
        else "A false alarm counts in the population, but the unit is working. Check the top row." if a[1]
        else "The top needs the alarming units with faults." if not a[0]
        else "The base must count every alarm, including those on working units." if not all(a[4:6]) else ""),
      Puzzle("Use a second signal","An alarm sounds and the next test is positive. Which groups belong in the total when we work out the risk of a fault now?",
        grid([h-2,2,1,f-1],2,heads=["Positive","Negative"],rowNames=["Fault","Fine"],legend="Only the units that sounded an alarm"),[1,0,1,0],
        "The table is already restricted to alarms. Keep every second-test positive, regardless of true state.",
        ("Start from the first alarm group.","The second result narrows that group further.","A working unit can still test positive."),
        f"The first risk was {h}/{n}. Of the positive retests, {h-2} have faults and one does not. Updated risk = {h-2}/{h-1}.",
        "Using retest counts within the first group allows dependence between the sensors.")
    ]

def processes(v):
    down=[1,2,3][v]
    target=[2,3,4][v]
    def stationary(a):
        if min(a)==0:
            return "Both states must communicate. Give each direction a positive flow."
        return "" if target*a[0]==a[1] else f"For every {target} working and 1 failed unit, expected flows are {target*a[0]}/10 out and {a[1]}/10 back."
    return [
      Puzzle("Collect incoming mass","Select every arrow that ends at Failed tomorrow. A unit can start in either state today.",
        dict(grid(["OK → OK","OK → Failed","Failed → OK","Failed → Failed"],2),kind="flow",rates=[10-down,down,4,6]),
        [0,1,0,1],"A row lists destinations from one starting state. Follow the arrowheads into Failed.",
        ("You need tomorrow's state.","Today either state is possible.","A failed unit can stay failed without a new breakdown."),
        f"From OK take {down}/10. From Failed take 6/10. Multiply each by its starting share before adding.",
        "Repairs and new failures both affect the next inventory."),
      Puzzle("Build transition rows",f"Failures per 10 working units today = {down}. Repairs per 10 failed units = 4. Fill in tomorrow’s counts out of 10 for each row.",
        adjust(["OK → OK","OK → Failed","Failed → OK","Failed → Failed"],[5,5,5,5],0,10,view="basis",transition=True),[10-down,down,4,6],
        "Every starting state needs a complete row. The first entry in row two counts repairs.",
        ("Rows describe today. Columns describe tomorrow.","Each row totals ten.","Subtract the number of failures from ten to get OK → OK."),
        f"Rows [{10-down}, {down}] and [4, 6] each total ten. Divide by ten to get probabilities.",
        "A complete row accounts for every destination."),
      Puzzle("Balance long-run flows",f"Keep a steady ratio of {target} working units to 1 failed unit. Set both rates above zero, in units of 1 in 10.",
        adjust(["Failure per 10 working","Repair per 10 failed"],[1,1],0,10,view="counts",diagram=[str(target)+" working","1 failed"]),[1,target],
        "Equal probabilities cannot balance unequal populations.",("The number leaving must equal the number arriving.","Multiply each probability by the number in its starting group.","If one in ten fails, how many must be repaired per ten?"),
        f"One solution is failure 1/10 and repair {target}/10. Outflow {target} × 1/10 equals inflow 1 × {target}/10. Staying put fills each row.",
        "Stationarity keeps the overall proportions stable while individual units still move.",stationary,
        lambda a:f"Your expected flows balance. {target} × {a[0]}/10 = 1 × {a[1]}/10. The working fraction remains {target}/{target+1} in the next step.")
    ]

def simulation(v):
    threshold=[6,7,8][v]
    times=[5,8,7,6,9,4]
    works=[True,True,False,True,False,False]
    ids=[i for i,t in enumerate(times) if works[i] and t<=threshold]
    goal=[5,2,1][v]
    sizes=[100,625,2500]
    return [
      Puzzle("Define the event",f"Select all trips that arrive by hour {threshold}, including that hour, with working equipment.",
        grid([f"{t} h · "+("OK" if flag else "Broken") for t,flag in zip(times,works)],2),mask(6,ids),
        "Check both columns. A broken load fails even if it arrives early. A working load that arrives exactly at the deadline counts.",
        ("Start with functioning equipment.","Compare only those times against the cutoff.","A working delivery at 5 h counts."),
        f"{len(ids)} of six simulated deliveries meet both tests. Estimate = {len(ids)}/6.",
        "The event definition must match the decision before counting outcomes."),
      Puzzle("Budget for precision",f"How few independent trials can we use? Choose the smallest batch whose standard error stays at or below {goal} percentage points even in the worst case.",
        pick(["100 trials","625 trials","2,500 trials"],diagram=["n trials","√n","50 / √n points"]),[v],
        "A larger batch may qualify but cost too much. Compare the error bound for each budget.",
        ("Use independent trials.","Take a square root before dividing.","Try 100 draws first. Divide 50 by √100 to get the error limit in points."),
        f"Divide 50 by each square root. For 100 trials, 50 ÷ 10 = 5 points. For 625, 50 ÷ 25 = 2. For 2,500, 50 ÷ 50 = 1. The smallest batch that meets the limit has {sizes[v]} trials.",
        "This plans precision across repeated runs without rewarding a lucky estimate."),
      choice("Diagnose model error","We model failures separately. In real life, one power cut can stop both machines. How should we improve the simulation?",v,
        ["Simulate a shared outage","Increase the trial count","Choose the luckiest seed"],
        ["More trials give a steadier estimate for the same model. They still miss the shared power cut.","Choosing after seeing results biases the estimate."],
        ("Why might both units stop together?","Ask whether the missing event can occur in this model.","Draw a common power state before either unit."),
        "For example, suppose power fails 10% of the time. Otherwise each machine fails independently with chance 0.1. Both stop with chance 0.1 + 0.9 × 0.1 × 0.1 = 0.109. The first term counts the shared outage.",
        "Check model structure before buying precision.",diagram=["Power supply","Two units","Shared risk"])
    ]

def chains(v):
    weight=[4,5,2][v]
    accept=1/weight
    return [
      choice("Compare move probabilities",f"We propose a move from weight {weight} to weight 1. We propose either direction equally often. What is the chance we accept this move?",v,
        [f"1/{weight}","1",f"1/{weight+1}"],["A move to a lighter state can be rejected. Check the ratio direction.","Normalizing the two weights gives a conditional redraw. This move uses a Metropolis proposal."],
        ("Reverse and forward proposals are equally likely.","Compare proposed weight to current weight.","Cap the ratio at one."),
        f"Divide the new weight 1 by the old weight {weight}. Keep the smaller of 1 and that ratio. The chance is {accept:g}. Dividing both weights by the same total would give the same ratio.",
        "A ratio lets you explore states even when their total weight is hard to compute.",diagram=[f"A · weight {weight}","B · weight 1"]),
      Puzzle("Retain rejected proposals","Start at A. After each proposal, which steps leave us at A? Select all of them.",
        grid(["Reject B","Move to B","Move to A","Reject B","Move to B"],1),[1,0,1,1,0],
        "After a rejection keep the state before that proposal. The rejected destination is never recorded.",
        ("Trace time down the rows.","Start at A and change only on a move.","Step one rejects B, so record A."),
        "The record is A, B, A, A, B. Three of five steps belong to A. Counting only moves gives one A in three destinations.",
        "Holding times are part of the empirical distribution."),
      choice("Assess mixing","Two runs start far apart and keep visiting different groups of states. What should we check?",v,
        ["Check for slow mixing","Both have converged","Average them 50:50"],
        ["Stability within a cluster gives no evidence about travel between clusters.","The starting split does not determine the target weights."],
        ("Compare the ranges visited.","Look for a crossing.","One chain never visits the other chain’s region."),
        "Each row stays near its starting point. The averages differ. We cannot use these rows to tell how often a well-traveled walk would visit each area.",
        "Compare multiple starts and improve transitions before relying on an average.",matrix=[[1,1,2,1,1],[8,9,9,8,9]],legend="Position at five successive steps · one chain per row")
    ]

DECKS.update({
    "distributions": ("Mass and spread","distributions","moments",distributions),
    "conditioning": ("Choosing a population","conditioning","conditional",conditioning),
    "inference": ("Updating evidence","inference","bayes",inference),
    "processes": ("Transitions and balance","processes","kernels",processes),
    "simulation": ("Counting futures","simulation","convergence",simulation),
    "chains": ("Sampling a chain","chains","metropolis",chains),
})


def energy(v):
    costs=rotated([0,2,2,0],v)
    mass=[4 if c==0 else 1 for c in costs]
    return [
      Puzzle("Find likely states","At the same temperature above zero, which states are most likely? Select all ties using the energy table.",
        grid(costs,2,heads=["B = 0","B = 1"],rowNames=["A = 0","A = 1"]),[int(c==0) for c in costs],
        "High energy means smaller weight here. Check for ties at the lowest value.",
        ("Compare entries before computing any exponential.","The minus sign reverses their order.","One zero-energy state has weight exp(0) = 1. Look for a tie."),
        "Each zero gets weight 1. Each 2 gets exp(−2/T), less than 1 at positive T. Dividing by the same total preserves ties.",
        "Sampling a system keeps even less likely states possible."),
      Puzzle("Normalize weights","Divide 10 equally likely tickets among 00, 01, 10 and 11. Match each state’s share to its weight.",
        adjust(["00","01","10","11"],[1,1,1,1],0,10,view="mass",legend="Weights in state order · "+str([2*x for x in mass])),mass,
        "Keep the relative sizes. Sharing ten tickets evenly would discard the interaction.",
        ("Add all four weights.","The total weight is twenty.","A state with weight two gets one of the ten tickets."),
        f"Divide every weight by 20 and multiply by 10. Ticket counts in state order are {mass}.",
        "Normalization converts relative preference to probability."),
      choice("Distinguish heat from search","The sampler stays near low energies. Which change would make high energies more likely in the long run if we keep proposing moves the same way?",v,
        ["Raise temperature","Lower temperature","Only record minima"],["Cooling increases the relative penalty for high energies.","Discarding the high states changes the question."],
        ("Keep the energies fixed.","Compare a cost gap divided by temperature.","A gap of 2 becomes 1 after division by temperature 2."),
        "For a gap of 2 the weight ratio exp(−2/T) rises from about 0.14 at T = 1 to 0.37 at T = 2. This changes the target.",
        "Heating can help exploration. Samples at that temperature describe a different distribution.",diagram=["Energy gap 2","Divide by T","Relative weight"])
    ]

def compute(v):
    k=1+v
    values=[[1,2,3],[4,5,6]]
    j=(v+1)%3
    x=[2,1,0][v]
    y=x**3-2*x
    slope=3*x*x-2
    sums=rotated([f"[{6+k}, {15+k}]",f"[{6+3*k}, {15+3*k}]",f"[{21+2*k}]"],v)
    return [
      Puzzle("Batch independent rows","We add the numbers in each row separately. Select all the numbers used for the second total.",
        grid([1,2,3,4,5,6],3,rowNames=["Row 0","Row 1"]),[0,0,0,1,1,1],
        "Mapping keeps the row labels separate. Combining the two rows first loses one output.",
        ("Find the batch axis.","Each item is a whole row.","The second row starts at index 1."),
        "A row of shape (3,) becomes a scalar. Mapping across two rows gives [6,15] with shape (2,).",
        "Vectorization applies the same function to many examples without changing each example’s mathematics."),
      Puzzle("Broadcast then reduce",f"Add {k} to each number in column {j}, counting from 0. Which pair shows the new row totals?",
        pick(sums,matrix=values),[(-v)%3],
        "A single column receives the correction. Summing every entry would erase the batch axis.",
        ("First imagine the two changed cells.","Each row receives one addition.","The original first row sums to six."),
        f"A length-three vector with {k} at index {j} adds {k} once per row. Summing axis 1 yields [{6+k}, {15+k}].",
        "The same array shapes work in NumPy and JAX."),
      Puzzle("Follow a shared input",f"At x = {k}, which branches have a nonzero slope and so affect the slope of the sum? Select all of them.",
        grid(["x × x","5 (fixed)","2 × x"],3,legend="Three parallel branches feed a single addition"),[1,0,1],
        "A constant adds to the height but contributes no slope. Include all paths that vary with x.",
        ("Imagine changing x alone.","A shared input sends changes through more than one path.",f"The square contributes 2 × {k}. Which other branch depends on x?"),
        f"d(x² + 5 + 2x)/dx = 2x + 0 + 2. At x = {k} the gradient is {2*k+2}.",
        "Reverse-mode differentiation accumulates contributions when paths rejoin."),
      choice("Separate value and slope",f"For f(x) = x³ − 2x at x = {x}, choose the function value and its slope, in that order.",v,
        [f"Value {y} · slope {slope}",f"Value {slope} · slope {y}",f"Value {y} · slope {slope+4}"],
        ["A forward calculation gives the height first. The derivative is the rate at which that height changes.",
         "The height works. The second branch subtracts twice the input, so it contributes a negative slope."],
        ("Compute the height before comparing slopes.","The two paths contribute 3x² and −2 to the rate.",f"The cubic branch alone gives slope 3 × {x}² = {3*x*x}."),
        f"Value = {x**3} − {2*x} = {y}. Slope = 3 × {x}² − 2 = {slope}.",
        "An optimizer needs the loss to measure progress and its derivative to choose a small change.",
        diagram=[f"x = {x}","Cube x","Subtract 2x"],jax=x),
      choice("Choose a representation","Each short list has a different length. You only need each total once. What is the simplest way to start?",v,
        ["One array reduction","Compile separately for every length","Differentiate the sum first"],["Compilation setup may dominate one use per shape.","A derivative would answer a sensitivity question."],
        ("What output is required?","There is no repeated fixed-shape workload.","A direct sum already returns one scalar."),
        "For example [1,2,3] sums to 6 in an ordinary loop or one array reduction. Neither needs a new compiled program per batch.",
        "Consider JIT for repeated compatible shapes, then measure setup and synchronized execution.",diagram=["3 readings","5 readings next time","One total per batch"])
    ]

def circuits(v):
    start=[0,2,0][v]
    q=[.25,.25,.2][v]
    fraction=round(100*(2*q*(1-q) if start==0 else (1-q)**2+q*q),2)
    source=[0,0,1][v]
    goal=[1,3,0][v]
    solution=[[0,1],[0,2],[1,0]][v]
    def gate_check(a):
        bits=source
        for gate in a:
            if gate==0:
                bits ^= 2
            elif gate==1:
                bits=2*(bits%2)+bits//2
            elif bits>=2:
                bits ^= 1
        return "" if bits==goal else f"Even with both gates active you end at {bits:02b}. Trace the first wire through each operation."
    probs=[fraction,100-fraction,round(100*q,2)]
    return [
      Puzzle("Wire two gates",f"Start at {source:02b}. Choose two gates that give {goal:02b} when both gates act.",
        adjust(["Gate one","Gate two"],[0,0],0,2,view="gates",source=source,
               legend="PNOT flips left. PSWAP swaps. PCNOT flips right if left is 1."),solution,
        "Follow the current bit order at every step.",
        ("The left bit is written first.","A swap of two equal bits has no effect.",f"Start by testing {['PNOT','PSWAP','PCNOT'][solution[0]]}."),
        f"One construction is {['PNOT','PSWAP','PCNOT'][solution[0]]} then {['PNOT','PSWAP','PCNOT'][solution[1]]}. Trace only the active branch for this question.",
        "In a probabilistic circuit other branches can leave either gate inactive.",gate_check),
      Puzzle("Combine flip paths","The left bit may flip twice. The flips happen independently. What is the chance it ends at 1?",
        pick(rotated([f"{x:g}%" for x in probs],v),diagram=[f"Start {start:02b}",f"Flip {q:.0%}",f"Flip {q:.0%}"],native=dict(source=start,q=q)),
        [(-v)%3],"A double flip returns to the starting bit. Separate the paths with exactly one flip from those with zero or two.",
        ("The right bit never changes.","Exactly one flip can happen in two orders.",f"Flip then hold contributes {q} × {1-q}."),
        f"One flip has probability 2 × {q} × {1-q} = {2*q*(1-q):g}. Starting from {start:02b}, the final probability of left = 1 is {fraction:g}%.",
        "Use the calculated chances as a guide. A short run of the circuit in software can give slightly different shares."),
      choice("Interpret a simulation","The model predicts 32% ones. A simulation gives 166 ones in 512 trials. What can we conclude?",v,
        ["Consistent with sampling noise","The gate probability must be wrong","Physical hardware was tested"],
        ["An exact fraction rarely recurs in a finite sample.","Torx here is a software simulation."],
        ("How much could the count change just by chance?","Expected count is 512 times 0.32.","A typical count fluctuation is about 11."),
        "The expected count is 163.84. The standard deviation is √(512 × 0.32 × 0.68) ≈ 10.56. A difference of 2.16 is small.",
        "This illustrative run cannot certify a backend or prove the model.",diagram=["Exact 32%","Example count","166 of 512"])
    ]

def decisions(v):
    cap=80+10*v
    charges=[65,75,85,95]
    rates=[80,92,94,97]
    budget=[10,12,14][v]
    def feasible(x):
        price=2*x[0]+3*x[1]
        if price>budget:
            return f"Cost {price} exceeds {budget}. Reduce a quantity before checking coverage."
        return "" if sum(x)>=budget//2-1 and min(x)>0 else "Keep both items in stock and reach the requested total."
    return [
      Puzzle("Filter feasible options",f"Pick every route that costs at most ${cap} and arrives on time at least 90% of the time.",
        grid([f"${x} · {p}%" for x,p in zip(charges,rates)],2),
        [int(x<=cap and p>=90) for x,p in zip(charges,rates)],
        "A cheap route can miss the deadline target. An expensive route can exceed the cost cap.",
        ("Check the price first.","Now apply the same reliability floor to each remaining route.","The cheapest route has reliability only 80%."),
        f"Keep prices at or below ${cap} only if at least 90% of trips are on time. These prices in dollars pass both tests · {[x for x,p in zip(charges,rates) if x<=cap and p>=90]}.",
        "Constraints determine which choices can be considered."),
      Puzzle("Allocate stock",f"Buy at least {budget//2-1} items for ${budget} or less. Buy at least one of each kind.",
        adjust(["Filters · $2","Seals · $3"],[0,0],0,7,view="counts"),[budget//2-2,1],
        "Meeting the count alone can exceed the budget.",("Reserve one of each first.","The cost is two times filters plus three times seals.","Each exchange of a filter for a seal adds one dollar."),
        f"One plan buys {budget//2-2} filters and one seal for ${budget-1}. Different plans can be feasible.",
        "A feasible allocation can leave a small reserve.",feasible,
        lambda a:f"Your {sum(a)} items cover both types. The cost is 2 × {a[0]} + 3 × {a[1]} = ${2*a[0]+3*a[1]}, leaving ${budget-2*a[0]-3*a[1]} within budget."),
      choice("Optimize expected cost","Each late trip costs an extra $100. Which plan costs the least on average, including the fee?",v,
        ["$20 · 10% late","$10 · 30% late","$35 · 0% late"],
        ["The lowest fee can have a large expected loss.","Perfect reliability costs more here than the expected savings."],
        ("A probability is a fraction of one.","Multiply each risk by the loss, then add its fee.","A 30% risk of $100 contributes $30."),
        "Expected totals are $30, $40 and $35 for the $20, $10 and $35 fees respectively. The $20 plan minimizes this objective.",
        "A hard deadline could require a different objective.",diagram=["Fee","+ probability × loss","Expected cost"])
    ]

def capstone(v):
    amount=[12,8,10][v]
    return [
      Puzzle("Choose historical analogues","Today the stall has high humidity and normal pressure. Pick all days that match both readings.",
        grid(["High · low","High · normal","Low · normal","High · normal","High · normal","High · normal"],2,legend="Humidity · pressure"),[0,1,0,1,1,1],
        "Match both readings. One shared attribute alone admits different conditions.",
        ("Look at humidity first.","Pressure needs to agree as well.","The first day matches only humidity."),
        "Four days have both readings. The high-humidity, low-pressure day belongs to a different comparison group.",
        "A smaller group can be more relevant and less precise at the same time."),
      Puzzle("Build a forecast","It rained on 1 of 4 matching days. Split 12 forecast tickets between wet and dry to keep that same share.",
        adjust(["Wet","Dry"],[6,6],0,12,view="mass"),[3,9],
        "Keep the fraction constant when changing the number of tickets. The total must be twelve.",
        ("Twelve is a multiple of four.","Scale the wet and dry counts together.","One original observation represents three tickets."),
        "Wet = 1 × 3 = 3. Dry = 3 × 3 = 9. The forecast stays at 25%.",
        "Multiplying tickets does not create additional independent observations."),
      Puzzle("Make a defensible decision",f"There’s a 25% chance of rain. Without cover, rain costs $40. Cover prevents that loss and costs ${amount}. Select every option tied for the lowest average cost.",
        grid(["Buy cover","Leave uncovered"],2),[int(amount<=10),int(amount>=10)],
        "Compare the fee paid every day with the average loss. Include both options when tied.",
        ("What is the uncovered average over four matching days?","A single $40 loss is spread across four days.","Compare $40 / 4 with the fee."),
        f"Uncovered risk costs $10 in expectation. The fee is ${amount}. "+("Both choices tie." if amount==10 else "The smaller amount wins."),
        "This small synthetic history cannot establish that the market will be dry.")
    ]

DECKS.update({
    "energy": ("Energy and probability","energy","boltzmann",energy),
    "compute": ("Array computation and gradients","compute","batches",compute),
    "circuits": ("Probabilistic circuits","circuits","gates_lab",circuits),
    "decisions": ("Decisions under constraints","decisions","losses",decisions),
    "capstone": ("Market forecast","capstone","weather",capstone),
})

DECKS.update(EXTRA)
