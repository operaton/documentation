/**
 * Swizzled (wrapped) @theme/DocItem/Content.
 *
 * Appends a card list of the child pages to every *category index page*
 * (a `index.md` that acts as the landing page of a folder in the sidebar),
 * so such pages are no longer "empty" and the reader can navigate on without
 * relying on the sidebar.
 *
 * Opt out per page with front matter:
 *
 *   ---
 *   hide_child_pages: true
 *   ---
 */
import React, {type ReactNode} from 'react';
import Content from '@theme-original/DocItem/Content';
import type ContentType from '@theme/DocItem/Content';
import type {WrapperProps} from '@docusaurus/types';
import type {PropSidebarItem, PropSidebarItemCategory} from '@docusaurus/plugin-content-docs';
import {useDoc, useDocsSidebar} from '@docusaurus/plugin-content-docs/client';
import DocCardList from '@theme/DocCardList';

type Props = WrapperProps<typeof ContentType>;

/** Depth-first search for the category whose index page is `permalink`. */
function findCategoryByHref(
  items: PropSidebarItem[],
  permalink: string,
): PropSidebarItemCategory | undefined {
  for (const item of items) {
    if (item.type === 'category') {
      if (item.href === permalink) {
        return item;
      }
      const found = findCategoryByHref(item.items, permalink);
      if (found) {
        return found;
      }
    }
  }
  return undefined;
}

function useChildItems(): PropSidebarItem[] | undefined {
  const sidebar = useDocsSidebar();
  const {metadata, frontMatter} = useDoc();
  if (!sidebar || (frontMatter as {hide_child_pages?: boolean}).hide_child_pages) {
    return undefined;
  }
  const category = findCategoryByHref(sidebar.items, metadata.permalink);
  return category?.items.length ? category.items : undefined;
}

export default function ContentWrapper(props: Props): ReactNode {
  const childItems = useChildItems();
  return (
    <>
      <Content {...props} />
      {childItems && (
        <div className="margin-top--lg">
          <DocCardList items={childItems} />
        </div>
      )}
    </>
  );
}
