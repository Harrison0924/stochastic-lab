"""Additional 5.2 milestones. Each group owns a fresh, persistent key."""
from challenge_types import Puzzle, adjust, choice, grid, mask


def select(title, prompt, board, keep, wrong, focus, step, worked, use):
    return Puzzle(title, prompt, board, mask(len(board["initial"]), keep), wrong,
                  (focus, wrong, step), worked, use)


def build(title, prompt, labels, start, lo, hi, solution, wrong, focus, step, worked, use,
          view="rebuild", rule=None, explain=None, **kwargs):
    return Puzzle(title,prompt,adjust(labels,start,lo,hi,view=view,**kwargs),solution,wrong,
                  (focus,wrong,step),worked,use,rule,explain)


def compare(v,title,prompt,board,options,errors,hint,step,worked,use):
    return choice(title,prompt,v,options,errors,(hint,errors[0],step),worked,use,**board)


def shape(v):
    d,r,c=[(2,3,2),(3,2,1),(1,2,3)][v]
    return [
      select("Scalar or container","Select every scalar result. Brackets mean an array.",
        grid(["7","[7]","3 + 4","[[7]]"],2),[0,2],"An array with one entry can still have axes.",
        "Would you need an index?","Adding two single numbers gives a single number.",
        "7 and 3 + 4 each have shape (). The containers require one or two indices.",
        "A total can be a single number even when the original data is a table."),
      build("Assemble a stack",f"Build {d} daily tables with {r} rows of {c} temperatures each.",
        ["Days","Rows","Columns"],[1,1,1],1,3,[d,r,c],"Keep one axis per role, even with only one day.",
        "Count tables before cells.",f"Each table must hold {r*c} readings.",
        f"Shape ({d}, {r}, {c}) holds {d*r*c} temperatures. The first size counts tables.",
        "A singleton day axis lets the same program accept longer records.",view="stack"),
      compare(v,"Reshape without loss","A camera stores 24 pixels per frame. Which layout keeps every pixel once?",
        dict(diagram=["24 pixels","Equal rows","Four columns"]),
        ["6 rows","4 rows","24 rows"],["Four columns need not imply four rows.","One row contains four pixels."],
        "The pixel count must stay fixed.","Divide 24 by the width, four.","24 / 4 = 6 rows. A square of side four would drop eight pixels.",
        "Reshaping changes addresses while preserving storage order.")
    ]


def indexing(v):
    j=[1,2,0][v]
    return [
      select("Catch invalid addresses","For shape (2, 3), select every invalid nonnegative index pair.",
        grid(["[0, 2]","[2, 0]","[1, 3]","[1, 1]"],2),[1,2],"The last index is one less than the size.",
        "Start counting at zero.","The only row labels are 0 and 1.",
        "[2, 0] exceeds the row range. [1, 3] exceeds the column range.",
        "Bounds checks prevent reading an unrelated observation."),
      select("Take alternating readings","Starting at position 1, keep every second reading up to but excluding position 7.",
        grid(list(range(10,18)),4,legend="Positions 0–7 run left to right, then down."),[1,3,5],
        "The stop position is excluded.","Values and positions differ.","Start at 11, then advance by two positions.",
        "Indices 1, 3 and 5 select 11, 13 and 15. Position 7 is outside the slice.",
        "A fixed stride can align readings from a pair of alternating instruments."),
      select("Track a transposed reading",f"Tap the original reading that moves to [{j}, 1] after rows and columns exchange places.",
        grid([11,12,13,21,22,23],3,legend="Original table · count from zero"),[3+j],
        "Transposition swaps the two coordinates, without reversing either axis.","Work backwards from the new column.",
        "Column 1 of the output came from row 1.",
        f"Original [1, {j}] becomes [{j}, 1]. The value {21+j} stays fixed.",
        "Reorienting a table preserves each sensor’s identity.")
    ]


def order(v):
    return [
      compare(v,"Move a batch axis","Move time to the front. Preserve the order of the other axes.",
        dict(diagram=["2 stations","4 channels","6 times"]),
        ["(6, 2, 4)","(6, 4, 2)","(2, 6, 4)"],["Reversing all axes exchanges channel and station too.","The time axis must be first."],
        "Follow names before sizes.","Keep station before channel.","New order [2, 0, 1] yields (6, 2, 4). All 48 entries remain.",
        "Time-first layout presents one complete time step at a time."),
      select("Cut through layers","Keep the last column of every row in every layer.",
        grid(list(range(1,13)),3,tensor=True,shape=[2,2,3]),[2,5,8,11],
        "Selecting the last table fixes the wrong axis.","Columns run horizontally.",
        "Column 2 ends the first row at 3.","Keeping column 2 gives [[3, 6], [9, 12]]. The other two axes survive.",
        "One measurement channel can be extracted across all sampled positions."),
      compare(v,"Keep a size-one axis","A system requires a three-axis input. Extract just day zero while preserving all axes.",
        dict(diagram=["Days × places × hours","Shape (5, 2, 3)"]),
        ["(1, 2, 3)","(2, 3)","(0, 2, 3)"],["Removing the day axis gives two axes.","Zero is the address. It is not the count."],
        "How many days did you keep?","Selecting a range of length one retains its axis.",
        "A slice from day 0 up to day 1 has length one and preserves shape (1, 2, 3).",
        "This keeps one-day inputs compatible with the batch interface.")
    ]


def expand(v):
    return [
      select("Spot compatible shapes","Select every offset shape that can be added to (2, 3) without changing its shape.",
        grid(["()","(3,)","(2,)","(2, 1)","(1, 2)","(3, 1)"],2),[0,1,3],
        "Compare from the right. Only a missing or size-one axis can stretch.","Start at the last length, 3.",
        "A scalar has no conflicting axes.","A scalar covers all entries, (3,) corrects columns, and (2, 1) corrects rows.",
        "The right shape makes the intended sharing explicit."),
      compare(v,"Build a larger result","Add a column to a row. Which result shape appears?",
        dict(diagram=["(3, 1)","+ (1, 4)"]),["(3, 4)","(1, 1)","(3,)"],
        ["Each singleton expands to the other non-singleton size.","Addition keeps both aligned axes."],
        "Inspect the two positions separately.","The first pair 3 and 1 gives 3.",
        "Axis sizes become 3 and 4. Each of three starting values pairs with four adjustments.",
        "A calendar can combine a daily baseline and four hourly offsets."),
      select("Identify a shared correction","An offset of shape (2, 1, 3) changes at [1, 0, 1]. Mark every affected (2, 2, 3) reading.",
        grid(list(range(1,13)),3,tensor=True,shape=[2,2,3]),[7,10],
        "Only the middle axis expands.","Hold layer and column fixed.","Start at layer 1, column 1. Include both rows.",
        "The same correction reaches [1, 0, 1] and [1, 1, 1], readings 8 and 11.",
        "Each station can use its own correction per sensor across multiple times.")
    ]


def calibrate(v):
    base=[1+v,4+v,2+v]
    return [
      build("Recover a missing offset","Correct the readings to [4, 4, 4] by adding one vector.",
        ["First","Second","Third"],[0,0,0],-4,4,[4-x for x in base],
        "Subtract each original from the matching target.","Keep the component order.",
        f"First correction = 4 − {base[0]}.",f"[4, 4, 4] minus {base} gives {[4-x for x in base]}.",
        "Calibration can decrease a high reading as well as increase a low one.",view="correct",fixed=base),
      select("Separate two corrections","Add a row correction [2, −1] down the side and a column correction [0, 1, −2] across the top. Select unchanged entries.",
        grid([4,1,5,2,9,7],3,heads=["+0","+1","−2"],rowNames=["+2","−1"]),[2,4],
        "Two nonzero corrections can cancel.","Consider the sum of corrections, regardless of the reading.",
        "A +2 row cancels a −2 column.","The top right and bottom middle receive net zero. All other sums are nonzero.",
        "Separating two causes helps identify which measurements are unaffected."),
      compare(v,"Detect an impossible calibration","One shared length-three vector must raise every value in row one by 1 and row two by 2. Can it?",
        dict(matrix=[[2,1,0],[3,4,5]]),["No, use a (2, 1) offset","Yes, use [1, 2, 1]","Yes, add scalar 2"],
        ["The proposed vector varies by column.","A scalar applies to every cell."],
        "Compare the needed corrections in a single column.","Each column would need two different offsets.",
        "A length-three vector shares its entry across rows. The column [[1],[2]] varies by row instead.",
        "A legal broadcast can still encode the wrong model.")
    ]


def summaries(v):
    return [
      select("Match the axes","Pick all axis reductions that leave exactly two outputs from a (2, 4) matrix, with no retained singleton.",
        grid(["Sum axis 1","Mean axis 0","Min axis 1","Max all"],2),[0,2],
        "The operation changes how numbers combine. The axis determines what remains.","Retain the first axis.",
        "Removing the length-four axis leaves two entries.","Both summing and minimizing across four columns give shape (2,).",
        "A summary may change without changing the dimensions."),
      compare(v,"Keep a dimension","Subtract each station’s own mean from its four readings. Choose the mean shape that broadcasts correctly.",
        dict(matrix=[[2,4,6,8],[3,3,3,3]],legend="One station per row"),
        ["(2, 1)","(2,)","(1, 4)"],["The trailing 2 cannot align with 4.","Four means would describe columns."],
        "Each station needs one mean.","Keep the reduced axis at length one.","Means [[5],[3]] subtract from their own rows. Each centered row sums to zero.",
        "Keeping a singleton makes normalization easier."),
      select("Choose a complete summary","A log must report the coldest and hottest times’ temperatures. Select the two necessary operations.",
        grid(["Mean","Minimum","Sum","Maximum"],2,legend="Temperatures · 8, 6, 11, 5 °C"),[1,3],
        "An average or total can hide the extremes.","Locate both ends of the observed range.","The lowest reading is 5 °C.",
        "Minimum 5 °C and maximum 11 °C describe the bounds. Their difference is 6 °C.",
        "A daily range needs both extremes.")
    ]


def reverse(v):
    t=6+v
    return [
      build("Rebuild a total",f"Make three positive readings with sum {t} and maximum 4.",
        ["A","B","C"],[1,1,1],1,5,[4,1,t-5],"Check the total and the largest value separately.",
        "At least one entry must be four.",f"After a four the other two must total {t-4}.",
        f"One example is [4, 1, {t-5}].","A total and an extreme need not reveal the original order.",
        rule=lambda a:"" if sum(a)==t and max(a)==4 else f"Your total is {sum(a)} and maximum is {max(a)}. Both targets matter.",
        explain=lambda a:f"{a} totals {sum(a)}. The largest reading is {max(a)}. Permutations also work."),
      build("Replace missing readings","The two daily means must both be 4. Supply each missing reading.",
        ["Day one","Day two"],[1,1],0,8,[6,2],"A two-reading mean of 4 requires a total of 8.",
        "Reconstruct the sum first.","Day one already contains 2.","2 + 6 = 8 and 6 + 2 = 8. Dividing by two gives 4 each day.",
        "Missing values can sometimes be recovered from known group sizes and means.",legend="Day one [2, ?] · Day two [6, ?]"),
      compare(v,"Avoid averaging averages","One room logs 9 °C once. Another averages 5 °C over three readings. Find the mean of all four.",
        dict(diagram=["1 × 9 °C","3 × 5 °C"]),["6 °C","7 °C","14 °C"],
        ["Equal weights give each room the same influence even though their counts differ.","Adding means does not pool observations."],
        "Weight each group by its count.","Three readings with mean five sum to fifteen.",
        "(9 + 3 × 5) / 4 = 24 / 4 = 6 °C.","Combining summaries requires knowing how many readings each represents.")
    ]


def vectors(v):
    k=2+v
    return [
      select("Separate length from direction","Select all vectors pointing in the same direction as [1, 2].",
        grid(["[2, 4]","[−1, −2]","[0, 0]","[3, 6]","[2, 1]","[1, 1]"],2),[0,3],
        "Negative scaling reverses direction and zero has none.","Compare the two component ratios.",
        "Doubling both components preserves the arrow.","[2, 4] and [3, 6] multiply both entries by the same positive number.",
        "Velocity can change speed without turning."),
      build("Undo a displacement",f"Move from (1, 2) to ({k}, 0). Build the displacement vector.",
        ["Horizontal","Vertical"],[0,0],-4,4,[k-1,-2],"Add the move to the start, not to the origin.",
        "Treat each direction separately.","The height falls by two.",f"({k} − 1, 0 − 2) = ({k-1}, −2).",
        "A map coordinate describes a destination. A displacement describes the trip."),
      build("Trade effort between tasks",f"At 2 hours per repair and 1 per check, fill exactly {k+2} hours. Include both tasks.",
        ["Repairs","Checks"],[1,0],0,5,[1,k],"Both counts must be positive.",
        "Multiply each count by its duration.","One repair leaves two fewer hours for checks.",
        f"2 × 1 + {k} = {k+2}.","The dot product converts counts into hours.",view="vector",fixed=[2,1],
        rule=lambda a:"" if min(a)>0 and 2*a[0]+a[1]==k+2 else f"Used {2*a[0]+a[1]} hours. Include both jobs and fill the shift.",
        explain=lambda a:f"2 × {a[0]} + 1 × {a[1]} = {k+2} hours.")
    ]


def maps(v):
    k=2+v
    return [
      build("Stretch without turning",f"Stretch horizontal lengths by {k}. Leave heights unchanged. Set the two basis images.",
        ["Top left","Top right","Bottom left","Bottom right"],[1,0,0,1],-1,4,[k,0,0,1],
        "Each column is where a unit arrow lands.","Follow the rightward arrow first.","The up arrow stays (0, 1).",
        f"Right goes to ({k}, 0) and up stays (0, 1). These are the columns.","Only the horizontal scale of a map changes.",view="basis"),
      select("Find fixed points","Reflection swaps x and y. Select all points that stay put.",
        grid(["(0, 0)","(1, −1)","(−1, −1)","(2, 0)","(1, 1)","(0, 2)"],2),[0,2,4],
        "A point must equal its own swapped pair.","Imagine folding the grid on its diagonal.","(1, −1) goes to (−1, 1).",
        "Only points on y = x have equal coordinates.","Fixed landmarks reveal a mirror line."),
      compare(v,"Spot lost information","A photo map sends (x, y) to (x + y, 0). Can the original always be reconstructed?",
        dict(matrix=[[1,1],[0,0]]),["No, distinct points collide","Yes, subtract y","Yes, the matrix is square"],
        ["The output does not tell us y.","A square matrix may still have identical columns."],
        "Look for two different inputs with the same image.","Try the two unit arrows.",
        "(1, 0) and (0, 1) both map to (1, 0). There is no unique inverse.","Projection discards a dimension.")
    ]


def products(v):
    k=v+2
    return [
      select("Match inner sizes","A has shape (2, 3). Select all valid shapes of B for a matrix product A B.",
        grid(["(2, 3)","(3, 1)","(1, 3)","(3, 4)"],2),[1,3],"Each B column must contain three entries.",
        "Pair an A row with a B column.","A row contains three components.",
        "The shared size 3 disappears. Outputs are (2, 1) and (2, 4).","One price per product allows any number of currencies."),
      build("Split two operations","Find the top-left entry under each operation on these two tables.",
        ["Cellwise product","Matrix product"],[1,1],0,9,[2,8],"The matrix product follows a whole row and column.",
        "Start both calculations with 1 × 2.","The second pair for the matrix product is 2 × 3.",
        "Cellwise gives 1 × 2 = 2. The row times column gives 2 + 6 = 8.",
        "Applying a mask and combining quantities with prices need different products.",view="multiply",matrix=[[1,2],[0,1],[2,0],[3,1]]),
      build("Recover unit prices",f"One apple and one pear cost {k+1}. Two apples and one pear cost {k+2}. Recover both prices.",
        ["Apple","Pear"],[0,0],0,5,[1,k],"Both receipts must agree with the same price vector.",
        "Compare the baskets.","Only one extra apple was bought.",
        f"Apple = {k+2} − {k+1} = 1. Pear = {k+1} − 1 = {k}.","Independent receipts can determine missing prices.",
        legend="Rows of quantities · [1, 1] and [2, 1]")
    ]


def rules(v):
    h=v-1
    return [
      select("Recognize a function","One input must have exactly one output. Pick every conflicting pair in this table.",
        grid(["2 → 4","3 → 4","1 → 3","2 → 5"],2),[0,3],"Sharing an output is fine. Sharing an input with two outputs is the conflict.",
        "Read from left to right.","Trace both arrows starting at 2.",
        "2 would have to map to both 4 and 5.","A deterministic lookup needs an unambiguous value per key."),
      build("Place a minimum",f"Move the bowl y = (x − h)² + b so its lowest point is ({h}, 2).",
        ["Shift h","Height b"],[0,0],-3,3,[h,2],"The square becomes zero at x = h.",
        "The smallest square is zero.","The outside term lifts the whole curve.",
        f"x = {h} cancels the inside. Adding 2 leaves the minimum at height 2.","A squared cost is lowest at its design setting.",view="parabola"),
      compare(v,"Check the order","A sensor doubles the reading, then adds 3. Which operation recovers the input from output y?",
        dict(diagram=["x","× 2","+ 3","y"]),["(y − 3) / 2","y / 2 − 3","(y + 3) / 2"],
        ["Dividing first also halves the offset.","Adding 3 again compounds the offset."],
        "Undo the last change first.","An input of 1 gives 5.",
        "Subtract 3 to recover 2x. Divide by 2 to recover x.","Calibration order matters when changing units.")
    ]


def derivatives(v):
    k=[-2,1,2][v]
    return [
      select("Read signed change","For y = x², select every x where the height is positive but the slope is negative.",
        grid([-2,-1,0,1,2,3],3),[0,1],"Slope describes motion to the right. Positive height alone says nothing about it.",
        "Which side goes down towards zero?","At zero both quantities vanish.",
        "x² > 0 for nonzero x. The slope 2x is negative to the left of zero.","A positive inventory can be falling."),
      build("Move the contact point",f"On y = x², find the tangent parallel to a line of slope {2*k}.",
        ["Contact x"],[0],-2,2,[k],"Parallel lines have equal slopes, even at different heights.",
        "Look at the tilt, not just the point.","The slope doubles the contact coordinate.",
        f"2x = {2*k} gives x = {k}. The height there is {k*k}.","Matching a rate is different from matching a level.",view="tangent"),
      compare(v,"Reject a false minimum","A cost x³ has zero slope at zero. Is this a local minimum?",
        dict(curve="cube",matrix=[[-1,0,1],[-1,0,1]],legend="First row x · second row cost"),["No, smaller costs lie just left","Yes, the slope is zero","Yes, the cost is zero"],
        ["A flat tangent alone does not tell which way the curve turns.","Zero cost need not be the smallest possible value."],
        "Consider a tiny negative x.","A negative number cubed remains negative.",
        "For every small positive h, (−h)³ < 0 < h³. The curve keeps rising.","Check nearby decisions before declaring an optimum.")
    ]


def gradients(v):
    x=v+1
    return [
      select("Hold one input fixed","At (1, 2), select the measurements that isolate a change in x alone.",
        grid(["(0, 2)","(1, 3)","(2, 3)","(2, 2)"],2),[0,3],"Keep the second coordinate at 2.",
        "Which coordinate is the control?","(1, 3) keeps the wrong quantity fixed.",
        "Only (0, 2) and (2, 2) keep y fixed while x changes.","A partial derivative isolates one input."),
      build("Assemble a gradient",f"For loss x² + 2y² at ({x}, 1), build the two local rates.",
        ["Rate in x","Rate in y"],[0,0],0,6,[2*x,4],"The coefficient 2 on y² also multiplies its derivative.",
        "Take the slope in one direction at a time.","Holding y fixed leaves slope 2x.",
        f"(2x, 4y) becomes ({2*x}, 4).","The two rates tell how sensitive loss is to each setting."),
      select("Avoid overshooting","For loss x², start at 2. Pick every rate r that strictly lowers loss after x ← x − r × 4.",
        grid(["0","0.25","0.5","1","1.5","2"],3),[1,2],"Moving past zero can lead back up the other side.",
        "The new distance from zero must be less than 2.","At rate 1 you land at −2.",
        "Rates 0.25 and 0.5 land at 1 and 0. A rate of 1 ties the starting loss.",
        "A downhill direction guarantees improvement only for sufficiently small positive steps.")
    ]

EXTRA={
    "shape":("Building a stack","foundations","arrays",shape),
    "index":("Valid addresses","foundations","arrays",indexing),
    "order":("Moving and keeping axes","foundations","arrays",order),
    "expand":("Singleton dimensions","foundations","broadcast",expand),
    "calibrate":("Inverse calibration","foundations","broadcast",calibrate),
    "summaries":("Choosing summaries","foundations","broadcast",summaries),
    "reverse":("Recover missing readings","foundations","broadcast",reverse),
    "vectors":("Directions and contributions","foundations","vectors",vectors),
    "maps":("Changing coordinates","foundations","matrices",maps),
    "products":("Products and prices","foundations","matrices",products),
    "rules":("Model a function","foundations","functions",rules),
    "derivatives":("Flat spots and slopes","foundations","tangent",derivatives),
    "gradients":("Sensitive directions","foundations","tangent",gradients),
}


def weights(v):
    k=2+v
    return [
      select("Audit a probability model","Select every valid list of probabilities for three exclusive, exhaustive outcomes.",
        grid(["0, ½, ½","1, 1, −1","¼, ¼, ¼","0, 1, 0"],2),[0,3],
        "Every entry must be nonnegative and all must sum to one.","Test the total and the signs separately.",
        "A certain event can leave two outcomes impossible.","[0, ½, ½] and [0, 1, 0] each sum to one with no negative entries.",
        "Normalization alone cannot fix negative weights."),
      build("Limit the tail",f"Allocate {2*k} tickets across delays. Exactly half must have some delay, and at most one ticket may exceed 1 hour.",
        ["On time","1 hour","3 hours"],[0,1,0],0,2*k,[k,k-1,1],"Both the 1-hour and 3-hour outcomes count as delayed.",
        "Start with all delayed trips, then split that group.","Moving one delayed ticket from 1 to 3 hours changes only the tail.",
        f"Assign {k} on time, {k-1} at one hour and one at three hours. Zero at three hours also works if all {k} delays take one hour.",
        "Meeting a deadline half the time says little about the severity of late trips.",view="mass",
        rule=lambda a:"" if sum(a)==2*k and a[0]==k and a[2]<=1 else f"Total {sum(a)}. Delays {a[1]+a[2]}. Over an hour {a[2]}. Check each constraint.",
        explain=lambda a:f"Delayed share ({a[1]} + {a[2]}) / {2*k} = ½. Severe delays have probability {a[2]}/{2*k}."),
      compare(v,"Measure probability by area","A uniform density is 2 from 0 to 0.5. What is the chance of landing between 0 and 0.1?",
        dict(diagram=["Width 0.1","Height 2"]),["0.2","2","0.1"],
        ["Height has units of inverse length.","Width needs the density multiplier."],"The whole rectangle has area 1.",
        "The strip is a fifth of the width.","Area = 0.1 × 2 = 0.2.","A density greater than one is possible on a short interval.")
    ]


def spread(v):
    m=3+v
    return [
      select("Preserve the center","Pick all equally weighted samples with mean 3 and positive variance.",
        grid(["1, 5","3, 3","1, 3, 5","2, 5"],2),[0,2],"Constant values give zero spread. Check the total against count × 3.",
        "Measure departures from 3.","The pair 1, 5 balances around 3.",
        "Both [1, 5] and [1, 3, 5] balance with some nonzero distances.","Center alone cannot describe reliability."),
      build("Recover a spread",f"Build two equally likely times, shorter first. Mean {m} hours, population variance 4 hours².",
        ["Short","Long"],[m,m],0,8,[m-2,m+2],"Variance is the average squared distance.",
        "Balance the times around the mean.","A squared distance of 4 comes from a distance of 2.",
        f"{m} ± 2 gives {m-2} and {m+2}. (4 + 4) / 2 = 4.","The standard deviation is in hours again."),
      compare(v,"Change the unit","A queue has variance 2 minutes². What is its variance in seconds²?",
        dict(diagram=["Minutes","× 60","Seconds"]),["7200","120","2"],
        ["Scaling distances by 60 scales squared distances twice.","A change of units changes numerical distances."],
        "Imagine squaring one converted difference.","60² = 3600.",
        "2 × 60² = 7200 seconds².","Compare variability only after converting units consistently.")
    ]


def pairs(v):
    return [
      select("Locate positive contributions","Means are both zero. Which observed pairs add a positive term to covariance?",
        grid(["(−2, −1)","(2, −1)","(−2, 1)","(2, 1)"],2),[0,3],
        "Multiply signed departures. Two negatives also give a positive product.","Look at the signs within each pair.",
        "The pair (2, −1) contributes −2.","Products are 2, −2, −2 and 2. Their average here is zero.","Co-movement includes falling together."),
      compare(v,"Test independence","X takes −1, 0, 1 equally often. Y = X². What does zero covariance tell us here?",
        dict(matrix=[[-1,0,1],[1,0,1]],legend="Top X · bottom Y"),["No linear trend, still dependent","Independent","Y is constant"],
        ["Knowing X determines Y.","Y takes both 0 and 1."],"Pair each X with its own square.",
        "The products at opposite ends cancel.","E[XY] = 0 and E[X] = 0, yet knowing X = 0 forces Y = 0.",
        "A curved relationship can evade correlation."),
      select("Keep a correlation","Temperatures and sales both vary with positive correlation. Select all changes to temperature alone that preserve that value.",
        grid(["Add 32","Multiply by 2","Negate","Set all to 1"],2),[0,1],
        "Reversing order flips the sign. A constant has undefined correlation.","Think of centered, standardized readings.",
        "Offsets disappear when subtracting the mean.","Positive rescaling cancels in the ratio of covariance to standard deviations. Adding a constant cancels on centering.",
        "Changing from Celsius to Fahrenheit preserves this association. It does not establish causation.")
    ]


def tables(v):
    k=1+v
    return [
      select("Change the reference group","Select every cell used in the denominator of P(alarm given dry).",
        grid([8,2,3,7],2,heads=["Alarm","Quiet"],rowNames=["Wet","Dry"]),[2,3],
        "An alarm is the event being counted. Dry defines the group.","First filter by weather.","Include dry days without an alarm.",
        "Only the dry row remains. 3 / (3 + 7) = 0.3.","False alarm rates are measured among actual negatives."),
      build("Rebuild a conditional table",f"Out of ten per row, alarms occur on 8 wet days and {k} dry days. Complete both rows in tenths.",
        ["Wet alarm","Wet quiet","Dry alarm","Dry quiet"],[8,0,k,0],0,10,[8,2,k,10-k],
        "Each row represents its own ten cases.","Compute the two complements separately.","Two wet days stayed quiet.",
        f"Rows [8, 2] and [{k}, {10-k}] both sum to ten.","A sensor model specifies a distribution for each weather state.",view="conditional"),
      compare(v,"Pool two groups","Two sites have 10 and 90 dry days. False alarms occur on 50% and 10% respectively. Find the combined false alarm rate.",
        dict(matrix=[[10,5],[90,9]],legend="Dry days · false alarms"),["14%","30%","60%"],
        ["The sites have unequal numbers of dry days.","Separate rates cannot simply be added."],
        "Count days, then divide once.","Site two contributes nine false alarms.",
        "(5 + 9) / (10 + 90) = 14%.","The mix of sites affects the pooled rate.")
    ]


def signals(v):
    return [
      select("Spot useful evidence","For an uncertain fault, select all positive signals that strictly increase its probability.",
        grid(["0.8 / 0.2","0.4 / 0.4","0.1 / 0.5","0.3 / 0.1"],2,legend="Each pair · P(+ | fault) / P(+ | healthy)"),
        [0,3],"A rare signal may still be much more likely under a fault.","Compare the two likelihoods within each pair.",
        "Equal likelihoods leave the odds unchanged.","Ratios 4 and 3 raise the odds. Ratio 1 leaves them fixed and 0.2 lowers them.",
        "Evidence depends on competing explanations."),
      build("Update an odds model","Start with 1 fault ticket per 4 healthy tickets. Evidence is twice as likely under fault. Allocate 6 posterior tickets.",
        ["Fault","Healthy"],[1,4],0,6,[2,4],"Multiply the odds by two, then normalize.",
        "Only the relative likelihood matters.","Double the fault weight while holding the healthy weight fixed.",
        "Weights 2 and 4 sum to 6, so P(fault | signal) = 2/6.","Doubling odds does not generally double probability.",view="mass"),
      compare(v,"Detect duplicated evidence","A dashboard mirrors one alarm on two screens. How many likelihood factors should update the prior?",
        dict(diagram=["One sensor","Two identical screens"]),["One","Two independent factors","Zero"],
        ["The second screen is certain given the first.","The original alarm still contains evidence."],
        "Identify the source of each observation.","The copy cannot surprise you once the original is known.",
        "P(original and copy | state) equals P(original | state).","Track measurement sources to avoid overconfidence.")
    ]


def forecasts(v):
    k=2+v
    return [
      select("Find incoming mass","Select the two transition probabilities contributing to tomorrow’s dry share.",
        grid([0.8,0.2,0.4,0.6],2,heads=["Dry","Wet"],rowNames=["Dry","Wet"],legend="Rows today · columns tomorrow"),[0,2],
        "Select the destination column, then weight by sources.","Two sources can reach dry.","Wet to dry contributes 0.4.",
        "Dry tomorrow = 0.8 × dry today + 0.4 × wet today.","Incoming flows aggregate across possible histories."),
      build("Balance two flows",f"Target 50% in each state. A → B is {k}/10. Complete the B row in tenths.",
        ["B to A","B to B"],[0,10],0,10,[k,10-k],"Equal starting masses need equal crossing rates.",
        "A balanced split cannot have net flow.","The return probability must match the outward probability.",
        f"0.5 × {k}/10 returns from B. Staying in B takes {10-k}/10.","Stationary shares can hide frequent movement."),
      compare(v,"Separate time and population","Two equally common states never switch. Which observation is compatible with a stationary 50/50 population?",
        dict(matrix=[[1,0],[0,1]]),["Every individual stays put","Every path alternates","Every long path is half in each"],
        ["Both off-diagonal entries are zero.","A single path only visits its starting state."],
        "Read one transition row.","A diagonal probability of one prevents switching.",
        "The identity matrix preserves every distribution. Each individual remains at its initial state.",
        "A stable population need not describe one individual’s time average.")
    ]


def samples(v):
    return [
      select("Build an event indicator","Select every successful trial. A delivery needs time ≤ 3 hours AND load ≥ 4 boxes.",
        grid(["3 h · 4","2 h · 2","4 h · 6","1 h · 5"],2),[0,3],
        "Check both thresholds, including equality.","Discard late trips first.","The first trip sits on both boundaries.",
        "Two of four meet both conditions. Their indicator average is 0.5.","The event definition controls the probability estimated."),
      build("Plan independent batches","One batch gives a standard error near 6%. Use the fewest equal independent batches for at most 2% under the same variance.",
        ["Batches"],[1],1,12,[9],"Uncertainty scales with the inverse square root of the count.",
        "The target is three times smaller.","Four batches would halve the error.",
        "6 / √9 = 2. Fewer than nine leave the design estimate above 2%.","This plans precision under a model. Actual errors still fluctuate."),
      compare(v,"Find a blind spot","A simulation ignores storms. A million runs give a tight interval. What should you test before trusting a delivery promise?",
        dict(diagram=["Fair weather only","1,000,000 draws"]),["Include storm scenarios","Repeat the same seed","Add more fair days"],
        ["The same seed reproduces the same assumptions.","More fair days cannot measure missing storm risk."],
        "Ask which outcomes are impossible by construction.","A tight interval measures simulation noise within the model.",
        "Vary the storm frequency and its delays, then compare estimates.","Precision can coexist with serious model bias.")
    ]


def traces(v):
    return [
      select("Select a Gibbs slice","States are AB. Keep A = 1 fixed while updating B. Select all eligible states.",
        grid(["00","01","10","11"],2),[2,3],"Read the fixed bit on the left.","Only one coordinate may vary.",
        "10 has the required first bit.","Normalize the weights of 10 and 11 to sample B given A.","A conditional update compares compatible configurations."),
      build("Keep the chain clock","Start at A. Count states after four proposals to the other state, with outcomes reject, accept, reject, reject.",
        ["At A","At B"],[0,0],0,4,[1,3],"Record one state per proposal. Exclude the initial state.",
        "A rejection consumes time.","The first two recorded states are A then B.",
        "A, B, B, B gives counts 1 and 3.","Discarding repeats can change empirical probabilities.",view="mass"),
      compare(v,"Challenge apparent stability","Two long chains appear flat in different regions. Which conclusion follows?",
        dict(matrix=[[0,1,0,0],[9,8,9,9]],legend="One trace per row"),["Investigate poor mixing","Both have converged","Average them equally for the exact target"],
        ["Stable local averages can hide a missed region.","The region weights are unknown."],"Compare across starting states.",
        "Neither trajectory crosses the gap.","Disagreement raises a warning. Flat local traces alone do not certify equilibrium.",
        "Compare against enumeration when a small reference is available.")
    ]


def potentials(v):
    return [
      select("Discard impossible pairs","Two factors multiply at each state. Select every state with zero joint weight.",
        grid(["1 × 0","2 × 1","0 × 3","1 × 1"],2),[0,2],"One zero factor vetoes a configuration.",
        "Check the product, not the sum.","A large companion cannot undo a zero.",
        "Weights are 0, 2, 0, 1. The normalizer is 3.","Hard constraints remove states entirely."),
      build("Sum out a hidden bit","Weights for 00, 01, 10, 11 are 1, 3, 2, 4. Allocate 10 tickets to the FIRST bit.",
        ["First is 0","First is 1"],[5,5],0,10,[4,6],"Keep the first bit fixed while adding over the second.",
        "Group states by their leading digit.","00 and 01 contribute to the same group.",
        "(1 + 3) / 10 = 0.4 and (2 + 4) / 10 = 0.6.","A marginal answers a question about part of a larger model.",view="mass"),
      compare(v,"Shift the energy baseline","With weights exp(−E) and fixed temperature 1, add 2 to every energy. How do normalized probabilities change?",
        dict(diagram=["[0, 1]","[2, 3]"]),["Unchanged","All shrink","The higher state becomes more likely"],
        ["Weights shrink but so does their sum.","The energy gap stays at one."],
        "Compare a ratio of weights.","Each weight gains the same factor exp(−2).",
        "The common multiplier cancels on normalization.","Only energy differences set relative odds at fixed temperature.")
    ]

EXTRA.update({
    "weights":("Balancing probabilities","distributions","moments",weights),
    "spread":("Variance and units","distributions","moments",spread),
    "pairs":("Reading paired data","distributions","moments",pairs),
    "tables":("Conditioning and pooling","conditioning","conditional",tables),
    "signals":("How evidence changes odds","inference","bayes",signals),
    "forecasts":("Incoming flows","processes","kernels",forecasts),
    "samples":("Precision and bias","simulation","convergence",samples),
    "traces":("Interpreting traces","chains","metropolis",traces),
    "potentials":("From weights to beliefs","energy","boltzmann",potentials),
})


def programs(v):
    k=v+1
    return [
      select("Separate a key from a draw","A simulation reuses the same random key for two same-shaped calls to the same sampler. Select every true statement.",
        grid(["Same numbers","Independent draws","Split for fresh keys","New key on every read"],2),[0,2],
        "A JAX key is an input value. Reading it leaves it unchanged.","Think of the sampler as a deterministic function of a key.",
        "Running the same function twice with identical arguments returns identical values.",
        "The two arrays match. Splitting the key supplies distinct subkeys for separate random draws.",
        "Repeating a trial with the same key can dramatically understate uncertainty."),
      build("Backpropagate both branches",f"At x = {k}, y = x² + 3x. Build the two branch slopes, then the total slope.",
        ["Square branch","Linear branch","Total"],[0,0,0],0,9,[2*k,3,2*k+3],
        "The slopes add where the two branches meet. A branch value is different from its slope.",
        "Take the local derivative of each term.","The derivative of 3x stays at 3.",
        f"The slopes are 2 × {k} = {2*k} and 3. Their sum is {2*k+3}.",
        "Automatic differentiation collects contributions along every path back to x.",view="branches",fixed=[k]),
      compare(v,"Choose a reusable computation","A station scores 100 equal-sized batches with the same formula. Which comparison tests whether compilation repays its setup cost?",
        dict(diagram=["Trace and compile","Execute","Repeat × 99"]),["Time the complete synchronized workload","Time only dispatch","Ignore the first execution"],
        ["A queued result may still be running.","The deployment pays setup once for these batches."],
        "Include both setup and useful work.","Force completion before stopping the timer.",
        "Compare setup plus all synchronized executions with the same inputs and outputs under the alternative.",
        "A faster steady state can still cost more on a short job.")
    ]


def wires(v):
    k=2+v
    return [
      select("Locate inactive controls","A controlled flip uses the RIGHT bit as control. Select inputs unchanged when the gate activates.",
        grid(["00","01","10","11"],2),[0,2],"Read the right bit first. A zero disables the flip.",
        "Separate activation from the control condition.","10 has control zero.",
        "00 and 10 stay put. 01 and 11 exchange because the right bit is one.",
        "Wire order changes which rows of the transition matrix move."),
      build("Recover a switch probability",f"Start at 10. After one probabilistic swap, {k}/10 of the mass is at 01. Assign ten tickets to the two branches.",
        ["Swap","Hold"],[0,10],0,10,[k,10-k],"Swapping changes 10 to 01. The identity branch keeps 10.",
        "Each destination has only one path.","Each ticket represents a tenth.",
        f"Swap gets {k} and hold gets {10-k}. Their weights sum to ten.",
        "On equal input bits the two paths would collide and the activation rate could not be recovered.",view="mass"),
      compare(v,"Check an exact zero","From 00 a single probabilistic flip acts only on the left wire. A simulator reports some 01 samples. What should you check first?",
        dict(diagram=["00","Flip left or hold","01 observed"]),["Wiring or bit labels","Only sample size","The switch probability is too small"],
        ["Even one impossible sample deserves investigation.","No activation probability changes the untouched bit."],
        "List every possible destination.","Holding gives 00. Flipping gives 10.",
        "The right bit is always zero. Random variation can alter frequencies only within the support.",
        "Comparing exact zeros catches implementation errors that wider error bars cannot explain.")
    ]


def plans(v):
    k=2+v
    return [
      select("Eliminate dominated options","Lower cost and lower delay are better. Select every option beaten on both measures by some other option.",
        grid(["$2 · 5 h","$4 · 3 h","$5 · 4 h","$3 · 6 h"],2),[2,3],
        "Find one alternative that is both cheaper and quicker.","The two cheapest options are not equally quick.",
        "Compare $5 with $4.","$4 beats $5 in both columns. $2 beats $3. The survivors trade price against time.",
        "Dominated options can be screened before choosing a trade-off."),
      build("Price a missed delivery",f"Route A costs 4 with a 50% miss rate. B costs {4+k} with no misses. Set the penalty per miss that makes expected costs tie.",
        ["Penalty"],[1],0,9,[2*k],"The penalty is paid only on missed trips.",
        "Compare B’s premium with the average penalty.","Half the penalty must cover the price gap.",
        f"4 + 0.5 × {2*k} = {4+k}. Both expected costs match.","A break-even price shows when a decision reverses."),
      compare(v,"Reserve a safety margin","Two plans have equal expected cost. Miss risk must stay at or below 10% in BOTH weather scenarios. Which survives?",
        dict(matrix=[[3,14],[9,10]],legend="Miss percentages · rows A and B · columns calm and storm"),
        ["Only B","Both on average","Neither"],
        ["An average can hide a breach in storms.","Exactly 10% meets this inclusive limit."],
        "Check the worse column per row.","The worst value for A is 14%.",
        "Worst risks are 14% and 10%. Only B meets both bounds.","A robust decision protects against each listed scenario. Unlisted conditions still matter.")
    ]


EXTRA.update({
    "programs":("Reproducibility and gradients","compute","batches",programs),
    "wires":("Branch paths and checks","circuits","gates_lab",wires),
    "plans":("Choosing under uncertainty","decisions","losses",plans),
})
