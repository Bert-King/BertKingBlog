import json,subprocess
from pathlib import Path
root=Path(__file__).resolve().parents[1];data=json.loads((root/'blog/.vuepress/theme/data/algorithm-java-solutions.json').read_text())
tests={
102:'eq(new S102().levelOrder(tree(3,9,20,null,null,15,7)).toString(), "[[3], [9, 20], [15, 7]]"); eq(new S102().levelOrder(null).size(),0);',
1091:'eq(new S1091().shortestPathBinaryMatrix(new int[][]{{0,1},{1,0}}),2);eq(new S1091().shortestPathBinaryMatrix(new int[][]{{0}}),1);eq(new S1091().shortestPathBinaryMatrix(new int[][]{{1}}),-1);',
994:'eq(new S994().orangesRotting(new int[][]{{2,1,1},{1,1,0},{0,1,1}}),4);eq(new S994().orangesRotting(new int[][]{{0,2}}),0);eq(new S994().orangesRotting(new int[][]{{1}}),-1);',
1:'eq(new S1().twoSum(new int[]{2,7,11,15},9),new int[]{0,1});eq(new S1().twoSum(new int[]{3,3},6),new int[]{0,1});',
167:'eq(new S167().twoSum(new int[]{2,7,11,15},9),new int[]{1,2});eq(new S167().twoSum(new int[]{-1,0},-1),new int[]{1,2});',
26:'int[] a26={0,0,1,1,1,2,2,3,3,4};eq(new S26().removeDuplicates(a26),5);eq(Arrays.copyOf(a26,5),new int[]{0,1,2,3,4});eq(new S26().removeDuplicates(new int[]{}),0);',
1456:'eq(new S1456().maxVowels("abciiidef",3),3);eq(new S1456().maxVowels("rhythms",4),0);',
3:'eq(new S3().lengthOfLongestSubstring("abba"),2);eq(new S3().lengthOfLongestSubstring("abcabcbb"),3);eq(new S3().lengthOfLongestSubstring(""),0);',
209:'eq(new S209().minSubArrayLen(7,new int[]{2,3,1,2,4,3}),2);eq(new S209().minSubArrayLen(100,new int[]{1,2,3}),0);',
303:'S303 a303=new S303(new int[]{-2,0,3,-5,2,-1});eq(a303.sumRange(0,2),1);eq(a303.sumRange(2,5),-1);eq(a303.sumRange(0,5),-3);',
560:'eq(new S560().subarraySum(new int[]{1,1,1},2),2);eq(new S560().subarraySum(new int[]{1,-1,0},0),3);eq(new S560().subarraySum(new int[]{0,0,0},0),6);',
704:'eq(new S704().search(new int[]{-1,0,3,5,9,12},9),4);eq(new S704().search(new int[]{1},2),-1);',
34:'eq(new S34().searchRange(new int[]{5,7,7,8,8,10},8),new int[]{3,4});eq(new S34().searchRange(new int[]{},1),new int[]{-1,-1});eq(new S34().searchRange(new int[]{Integer.MAX_VALUE},Integer.MAX_VALUE),new int[]{0,0});',
875:'eq(new S875().minEatingSpeed(new int[]{3,6,7,11},8),4);eq(new S875().minEatingSpeed(new int[]{1000000000,1000000000,1000000000},1000000000),4);',
206:'eq(array(new S206().reverseList(list(1,2,3))),new int[]{3,2,1});eq(new S206().reverseList(null),null);',
876:'eq(new S876().middleNode(list(1,2,3,4,5)).val,3);eq(new S876().middleNode(list(1,2,3,4,5,6)).val,4);',
203:'eq(array(new S203().removeElements(list(6,1,6,2,6),6)),new int[]{1,2});eq(new S203().removeElements(list(7,7),7),null);',
20:'eq(new S20().isValid("()[]{}"),true);eq(new S20().isValid("([)]"),false);eq(new S20().isValid("("),false);',
739:'eq(new S739().dailyTemperatures(new int[]{73,74,75,71,69,72,76,73}),new int[]{1,1,4,2,1,1,0,0});eq(new S739().dailyTemperatures(new int[]{30,30}),new int[]{0,0});',
215:'eq(new S215().findKthLargest(new int[]{3,2,1,5,6,4},2),5);eq(new S215().findKthLargest(new int[]{2,2,2},2),2);',
23:'eq(array(new S23().mergeKLists(new ListNode[]{list(1,4,5),list(1,3,4),list(2,6)})),new int[]{1,1,2,3,4,4,5,6});eq(new S23().mergeKLists(new ListNode[]{}),null);',
112:'eq(new S112().hasPathSum(tree(5,4,8,11,null,13,4,7,2,null,null,null,1),22),true);eq(new S112().hasPathSum(tree(1,2),1),false);eq(new S112().hasPathSum(null,0),false);',
104:'eq(new S104().maxDepth(tree(3,9,20,null,null,15,7)),3);eq(new S104().maxDepth(null),0);',
236:'TreeNode t236=tree(3,5,1,6,2,0,8,null,null,7,4);eq(new S236().lowestCommonAncestor(t236,t236.left,t236.right),t236);eq(new S236().lowestCommonAncestor(t236,t236.left,t236.left.right.right),t236.left);',
98:'eq(new S98().isValidBST(tree(2,1,3)),true);eq(new S98().isValidBST(tree(5,1,4,null,null,3,6)),false);eq(new S98().isValidBST(tree(Integer.MIN_VALUE,null,Integer.MAX_VALUE)),true);eq(new S98().isValidBST(tree(2,2,3)),false);',
200:'eq(new S200().numIslands(new char[][]{{\'1\',\'1\',\'0\'},{\'0\',\'0\',\'1\'}}),2);eq(new S200().numIslands(new char[][]{{\'0\'}}),0);',
207:'eq(new S207().canFinish(2,new int[][]{{1,0}}),true);eq(new S207().canFinish(2,new int[][]{{1,0},{0,1}}),false);eq(new S207().canFinish(3,new int[][]{}),true);',
547:'eq(new S547().findCircleNum(new int[][]{{1,1,0},{1,1,0},{0,0,1}}),2);eq(new S547().findCircleNum(new int[][]{{1}}),1);',
78:'eq(new S78().subsets(new int[]{1,2,3}).size(),8);eq(new HashSet<>(new S78().subsets(new int[]{1,2,3})).size(),8);eq(new S78().subsets(new int[]{}).toString(),"[[]]");',
77:'eq(new S77().combine(4,2).size(),6);eq(new S77().combine(1,1).toString(),"[[1]]");',
46:'eq(new S46().permute(new int[]{1,2,3}).size(),6);eq(new HashSet<>(new S46().permute(new int[]{1,2,3})).size(),6);eq(new S46().permute(new int[]{1}).toString(),"[[1]]");',
131:'eq(new S131().partition("aab").toString(),"[[a, a, b], [aa, b]]");eq(new S131().partition("a").toString(),"[[a]]");',
56:'eq(new S56().merge(new int[][]{{1,3},{2,6},{8,10},{15,18}}),new int[][]{{1,6},{8,10},{15,18}});eq(new S56().merge(new int[][]{{1,4},{4,5}}),new int[][]{{1,5}});',
435:'eq(new S435().eraseOverlapIntervals(new int[][]{{1,2},{2,3},{3,4},{1,3}}),1);eq(new S435().eraseOverlapIntervals(new int[][]{{1,2},{1,2},{1,2}}),2);',
55:'eq(new S55().canJump(new int[]{2,3,1,1,4}),true);eq(new S55().canJump(new int[]{3,2,1,0,4}),false);eq(new S55().canJump(new int[]{0}),true);',
70:'eq(new S70().climbStairs(1),1);eq(new S70().climbStairs(3),3);eq(new S70().climbStairs(45),1836311903);',
198:'eq(new S198().rob(new int[]{2,7,9,3,1}),12);eq(new S198().rob(new int[]{2,1,1,2}),4);eq(new S198().rob(new int[]{0}),0);',
62:'eq(new S62().uniquePaths(3,7),28);eq(new S62().uniquePaths(1,1),1);',
416:'eq(new S416().canPartition(new int[]{1,5,11,5}),true);eq(new S416().canPartition(new int[]{1,2,3,5}),false);eq(new S416().canPartition(new int[]{1,2,5}),false);',
300:'eq(new S300().lengthOfLIS(new int[]{10,9,2,5,3,7,101,18}),4);eq(new S300().lengthOfLIS(new int[]{7,7,7}),1);',
53:'eq(new S53().maxSubArray(new int[]{-2,1,-3,4,-1,2,1,-5,4}),6);eq(new S53().maxSubArray(new int[]{-5,-2,-3}),-2);',
121:'eq(new S121().maxProfit(new int[]{7,1,5,3,6,4}),5);eq(new S121().maxProfit(new int[]{7,6,4,3,1}),0);'
}
assert {str(i) for i in tests}==set(data)
header='''import java.util.*;
class TreeNode { int val; TreeNode left, right; TreeNode(int v) { val=v; } }
class ListNode { int val; ListNode next; ListNode(int v) { val=v; } }
'''
parts=[header]
for i,s in data.items():
 code=s['code'].replace('import java.util.*;','').replace('class Solution','class S'+i)
 if i=='303':code=code.replace('NumArray','S303')
 parts.append(code)
parts.append('''public class Check {
 static int assertions=0;
 static void eq(Object actual,Object expected) {assertions++; if(!Objects.deepEquals(actual,expected)) throw new AssertionError("actual="+actual+" expected="+expected);}
 static ListNode list(int... a) {ListNode d=new ListNode(0),t=d;for(int x:a){t.next=new ListNode(x);t=t.next;}return d.next;}
 static int[] array(ListNode h){List<Integer>a=new ArrayList<>();while(h!=null){a.add(h.val);h=h.next;}return a.stream().mapToInt(x->x).toArray();}
 static TreeNode tree(Integer... a){if(a.length==0||a[0]==null)return null;TreeNode root=new TreeNode(a[0]);Queue<TreeNode>q=new ArrayDeque<>();q.add(root);int i=1;while(i<a.length&&!q.isEmpty()){TreeNode p=q.poll();if(a[i]!=null){p.left=new TreeNode(a[i]);q.add(p.left);}i++;if(i<a.length){if(a[i]!=null){p.right=new TreeNode(a[i]);q.add(p.right);}i++;}}return root;}
 public static void main(String[] args) {
''')
for i,test in tests.items():parts.append('// '+str(i)+'\n'+test+'\n')
parts.append('System.out.println("PASS: 42 Java solutions, " + assertions + " assertions");}}')
d=Path('/tmp/bertking-java-reference-tests');d.mkdir(exist_ok=True);(d/'Check.java').write_text('\n'.join(parts));subprocess.run(['javac','--release','8',str(d/'Check.java')],check=True);subprocess.run(['java','-cp',str(d),'Check'],check=True)
