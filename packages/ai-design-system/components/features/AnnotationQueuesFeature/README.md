# AnnotationQueuesFeature

The app's annotation queues: the list (name, pack, open items, completed), and one queue's items to label by its rubric (pass/fail, a private note), each saved to a dataset with its reference output, then marked completed.

## Props

See `useAnnotationQueuesFeature.d.ts` (`AnnotationQueuesFeatureProps`).

## Usage

```tsx
<AnnotationQueuesFeature
  queues={queues}
  queue={openQueue}
  datasets={datasetOptions}
  onOpenQueue={(id) => navigate(`/apps/app-1/improvement/annotation-queues/${id}`)}
  onBack={() => navigate('/apps/app-1/improvement/annotation-queues')}
  onAnnotateItem={annotate}
  onCompleteItem={complete}
  onAddItemToDataset={addToDataset}
/>
```
